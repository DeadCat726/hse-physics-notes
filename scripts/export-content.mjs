import { createHash } from "node:crypto"
import { existsSync } from "node:fs"
import {
  lstat,
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  realpath,
  rename,
  rm,
  writeFile,
} from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"
import { slugifyFilePath } from "@quartz-community/utils"

const project = fileURLToPath(new URL("../", import.meta.url))
const content = path.join(project, "content")
const selected = ["Материал", "Приложения", "Навигация.md", "Подготовка материала.md"]
const simulator = "Материал/Физика/3 семестр/Статистическая физика/Визуализации/gas-in-a-box.html"
const simulatorNote = "Материал/Физика/3 семестр/Статистическая физика/Лекции/5 лекция (С).md"
const sourceIframe =
  /^<iframe src="https:\/\/[a-z0-9.-]+\.chatgpt\.site\/"[^>\n]*\btitle="Газ в сосуде"[^>\n]*><\/iframe>[ \t]*$/m
const unpublishedImage = "*Иллюстрация пока недоступна в открытой версии.*"
const excludedNames = /^(?:\.|AGENTS\.md$|CLAUDE\.md$|Claude outputs$|Инструкция$|_to_delete$)/i
const raster = /\.(?:png|jpe?g|gif)$/i
const privateText =
  /(?:file:\/\/|obsidian:\/\/|\/(?:Users|home)\/|[A-Z]:\\(?:Users|Documents)\\|\bATLAS\b|https:\/\/chatgpt\.com\/share\/|-----BEGIN [A-Z ]*PRIVATE KEY-----|\b(?:sk-proj-|github_pat_|ghp_)[a-z0-9_-]{12,}|[\w.+-]+@[\w.-]+\.[a-z]{2,})/i

const { values } = parseArgs({
  options: {
    source: { type: "string" },
    "dry-run": { type: "boolean" },
    apply: { type: "boolean" },
  },
})
if (!values.source || (values["dry-run"] && values.apply)) {
  console.error(
    "Использование: node scripts/export-content.mjs --source <каталог> [--dry-run | --apply]",
  )
  process.exit(2)
}

const normalize = (name) => name.normalize("NFC")
const compare = (a, b) => a.localeCompare(b, "ru", { numeric: true })
const sourcePath = path.resolve(values.source)
const included = new Map()
const excluded = new Map()
const renamed = new Map()
const changes = []
const missing = []
const withheld = []
const externalAssets = []

async function walk(root, relative, onFile, onExcluded = () => false) {
  const absolute = path.join(root, relative)
  const stat = await lstat(absolute)
  if (stat.isSymbolicLink()) throw new Error("Символическая ссылка: " + normalize(relative))
  if (stat.isDirectory()) {
    for (const filename of await readdir(absolute)) {
      const next = path.join(relative, filename)
      if (onExcluded(next, filename)) continue
      await walk(root, next, onFile, onExcluded)
    }
    return
  }
  if (!stat.isFile()) throw new Error("Ожидался обычный файл: " + normalize(relative))
  await onFile(relative, absolute, stat)
}

function setFile(relative, bytes, mtime = 0) {
  if (included.has(relative)) throw new Error("Совпадающие имена файлов: " + relative)
  included.set(relative, { bytes, mtime })
}

function yamlBody(text) {
  return text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "").trim()
}

function record(list, relative, target) {
  list.push(relative + " → " + target)
}

function markdownText(text) {
  return text.replace(/[\\[\]*_\x60]/g, "\\$&")
}

function portableName(relative) {
  const { dir, name, base, ext } = path.posix.parse(relative)
  const htmlExtension = [".md", ".html"].includes(ext) ? ".html" : ""
  const fits = (file, suffix = "") => {
    const slug = slugifyFilePath(file) + suffix
    return Buffer.byteLength(file) <= 255 && Buffer.byteLength(slug) <= 255
  }
  if (dir.split("/").some((part) => !fits(part))) {
    throw new Error("Слишком длинное имя папки для Linux: " + dir)
  }
  if (fits(base, htmlExtension)) return relative
  const hash = createHash("sha256").update(relative).digest("hex").slice(0, 12)
  const prefix = Array.from(name)
    .slice(0, 52)
    .join("")
    .replace(/\s+\S*$/u, "")
    .trimEnd()
  const shortened = prefix + " — " + hash + ext
  return path.posix.join(dir, fits(shortened, htmlExtension) ? shortened : hash + ext)
}

function preserveTitle(text, relative) {
  const frontmatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/)
  if (frontmatter && /^(?:title|"title"|'title')\s*:/m.test(frontmatter[1])) return text
  const title = "title: " + JSON.stringify(path.posix.basename(relative, ".md")) + "\n"
  if (frontmatter) return text.replace(/^(---\r?\n)/, (_, line) => line + title)
  return "---\n" + title + "---\n\n" + text
}

function findTarget(relative, target, byName) {
  let candidate
  try {
    candidate = normalize(decodeURIComponent(target))
  } catch {
    candidate = normalize(target)
  }
  if (path.posix.isAbsolute(candidate) || candidate.includes("\\")) return null
  const local = path.posix.normalize(path.posix.join(path.posix.dirname(relative), candidate))
  if (local === ".." || local.startsWith("../")) return null
  for (const name of [local, candidate]) {
    for (const matching of [name, name + ".md"]) {
      if (included.has(matching) || excluded.has(matching)) return matching
    }
  }
  if (candidate.includes("/")) return null
  const matches = byName.get(candidate) ?? []
  if (matches.length > 1) throw new Error("Неоднозначная ссылка: " + relative + " → " + target)
  return matches[0]
}

function replaceLinks(text, relative, byName) {
  return text.replace(
    /(!?)\[\[([^\]\n]+)\]\]|(!?)\[([^\]\n]*)\]\((?:<([^>\n]+)>|([^\s()\n]+))(?:\s+"[^"\n]*")?\)/g,
    (original, wikiEmbed, wiki, mdEmbed, mdLabel, angle, plain) => {
      const embed = Boolean(wiki ? wikiEmbed : mdEmbed)
      const [destination, label] = wiki ? wiki.split(/\s*\\?\|/, 2) : [angle ?? plain, mdLabel]
      const target = destination.split("#", 1)[0].trim()
      if (!target) return original
      if (/^(?:https?:)?\/\//i.test(target)) {
        if (!embed) return original
        record(externalAssets, relative, target)
        return unpublishedImage
      }
      const found = findTarget(relative, target, byName)
      if (found && included.has(found)) {
        const moved = renamed.get(found)
        if (!moved) return original
        const anchor = destination.includes("#") ? destination.slice(destination.indexOf("#")) : ""
        if (wiki) {
          const replacement = original.replace(destination, moved.replace(/\.md$/, "") + anchor)
          if (embed || label !== undefined) return replacement
          return replacement.slice(0, -2) + "|" + path.posix.basename(target) + "]]"
        }
        const at = original.indexOf(destination, original.indexOf("](") + 2)
        const link = path.posix.relative(path.posix.dirname(relative), moved)
        const encoded = encodeURI(link).replace(/\(/g, "%28").replace(/\)/g, "%29")
        return original.slice(0, at) + encoded + anchor + original.slice(at + destination.length)
      }
      if (found && excluded.has(found)) record(withheld, relative, found)
      else record(missing, relative, target)
      if (embed) return unpublishedImage
      return markdownText(label || path.posix.basename(target))
    },
  )
}

function cleanNote(relative, original, byName) {
  const hiddenCount = (original.match(/%%/g) ?? []).length
  if (hiddenCount % 2) throw new Error("Незакрытый комментарий Obsidian: " + relative)
  let text = original.replace(/%%[\s\S]*?%%/g, "")
  if (relative === simulatorNote && sourceIframe.test(text)) {
    if (!included.has(simulator)) throw new Error("Нет файла визуализации: " + simulator)
    text = text.replace(
      sourceIframe,
      '<a href="../Визуализации/gas-in-a-box.html" data-router-ignore="">Открыть модель «Газ в сосуде»</a>',
    )
  }
  if (relative === "Материал/Линал/6 модуль/Операции над внешними формами.md") {
    text = text.replace(
      "[[19. Векторное произведение в псевдоевклидовом пространстве с ориентацией. Векторное произведение в координатах. Теорема о векторном произведении.|",
      "[[Векторное произведение в псевдоевклидовом пространстве с ориентацией. Векторное произведение в координатах. Теорема о векторном произведении|",
    )
  }
  text = text.replace(
    / \*это стоит перепроверить[^*\n]*\*|^\*(?:это я пока|здесь вероятно будет уместен|проверить последнюю лекцию)[^*\n]*\*\r?\n/gm,
    "",
  )
  if (privateText.test(text) || /<(?:script|iframe|object|embed|img)\b/i.test(text)) {
    throw new Error("Проверьте локальные, личные или встроенные данные в заметке: " + relative)
  }
  text = text
    .replaceAll("$V\\to V^{**}$", "$V\\to V^{\\ast\\ast}$")
    .replaceAll("\\mu^*", "\\mu^{\\ast}")
    .replaceAll("\\Lambda' ^0_{0}", "{\\Lambda'}^0_{0}")
    .replaceAll("CaCl$_2\\cdot$6H$_2$O", "$\\mathrm{CaCl_2\\cdot 6H_2O}$")
    .replaceAll("Ce$_2$(SO$_4$)$_3\\cdot$9H$_2$O", "$\\mathrm{Ce_2(SO_4)_3\\cdot 9H_2O}$")
  const parts = text.split(
    /(^[ \t]*\x60\x60\x60[^\n]*\n[\s\S]*?^[ \t]*\x60\x60\x60[ \t]*(?:\n|$)|\x60[^\x60\n]*\x60|(?<!\\)\$\$[\s\S]*?\$\$|(?<![\\$])\$(?!\$)(?:\\.|[^$\\\n])+\$)/gm,
  )
  text = parts.map((part, i) => (i % 2 ? part : replaceLinks(part, relative, byName))).join("")
  const placeholder = unpublishedImage.replaceAll("*", "\\*")
  const duplicateImages = new RegExp("(" + placeholder + ")(?:\\s*\\1)+", "g")
  text = text.replace(duplicateImages, unpublishedImage)
  if (renamed.has(relative)) text = preserveTitle(text, relative)
  if (text !== original) changes.push(relative)
  return text
}

function printSection(title, lines) {
  console.log("\n" + title + " (" + lines.length + ")")
  for (const line of lines) console.log("  " + line)
}

async function main() {
  if ((await lstat(sourcePath)).isSymbolicLink())
    throw new Error("Выберите каталог-источник напрямую.")
  const root = await realpath(sourcePath)
  if (root === project || root.startsWith(project) || content.startsWith(root + path.sep)) {
    throw new Error("Источник должен находиться отдельно от проекта сайта.")
  }
  for (const entry of await readdir(root)) {
    if (!selected.includes(normalize(entry))) excluded.set(normalize(entry), "вне списка экспорта")
  }

  const approvedRaster = JSON.parse(
    await readFile(new URL("./approved-raster.json", import.meta.url), "utf8"),
  )
  if (
    !Array.isArray(approvedRaster) ||
    approvedRaster.some(
      (name) => typeof name !== "string" || !name.startsWith("Приложения/") || !raster.test(name),
    )
  ) {
    throw new Error("Проверьте список разрешённых фотографий в scripts/approved-raster.json.")
  }
  const approved = new Set(approvedRaster.map(normalize))
  for (const selection of selected) {
    await walk(
      root,
      selection,
      async (relative, absolute, stat) => {
        const name = normalize(relative)
        const suffix = path.extname(name).toLowerCase()
        const note = suffix === ".md" && !name.startsWith("Приложения/")
        const isAsset = name.startsWith("Приложения/") && (suffix === ".svg" || approved.has(name))
        if (!note && !isAsset && name !== simulator) {
          excluded.set(
            name,
            raster.test(name)
              ? "права на распространение не подтверждены"
              : "вне списка типов файлов",
          )
          return
        }
        let bytes = await readFile(absolute)
        if (suffix === ".svg") {
          const xml = bytes
            .toString()
            .replace(
              /<!DOCTYPE svg PUBLIC "-\/\/W3C\/\/DTD SVG 1\.1\/\/EN"\s+"http:\/\/www\.w3\.org\/Graphics\/SVG\/1\.1\/DTD\/svg11\.dtd">\r?\n/,
              "",
            )
          const hrefs = [...xml.matchAll(/\b(?:href|src)\s*=\s*["']([^"']*)/gi)]
          const cssUrls = [...xml.matchAll(/\burl\(\s*["']?([^)"']+)/gi)]
          if (
            /<(?:script|foreignObject|iframe|image)\b|<!DOCTYPE|\son[a-z]+\s*=/i.test(xml) ||
            [...hrefs, ...cssUrls].some(([, value]) => !value.trim().startsWith("#")) ||
            privateText.test(xml)
          ) {
            excluded.set(name, "проверьте SVG и внешние ресурсы")
            return
          }
          bytes = Buffer.from(xml)
        }
        if (name === simulator) {
          const html = bytes.toString().replaceAll("http://www.w3.org/2000/svg", "")
          if (
            /https?:\/\/|(?:fetch|XMLHttpRequest|WebSocket)\s*\(?|private key/i.test(html) ||
            privateText.test(html)
          ) {
            throw new Error("Проверьте ресурсы и данные в файле визуализации: " + name)
          }
        }
        setFile(name, bytes, stat.mtimeMs)
      },
      (relative, filename) => {
        if (!excludedNames.test(filename)) return false
        excluded.set(normalize(relative), "служебный путь")
        return true
      },
    )
  }

  for (const name of included.keys()) {
    const portable = portableName(name)
    if (portable !== name) renamed.set(name, portable)
  }
  const byName = new Map()
  for (const name of [...included.keys(), ...excluded.keys()]) {
    const base = path.posix.basename(name)
    const names = name.endsWith(".md") ? [base, base.slice(0, -3)] : [base]
    for (const key of names) byName.set(key, [...(byName.get(key) ?? []), name])
  }
  const notes = [...included.keys()].filter((name) => name.endsWith(".md"))
  for (const name of notes) {
    const file = included.get(name)
    file.bytes = Buffer.from(cleanNote(name, file.bytes.toString(), byName))
  }
  const nav = yamlBody(included.get("Навигация.md").bytes.toString())
  const courses = nav
    .slice(nav.indexOf("\n## Физика"))
    .trim()
    .replace("## Математический. анализ", "## Математический анализ")
    .replace(/^#### 1 семестр\s*(?:\r?\n)+(?=#### 2 семестр)/m, "")
    .replace(/^#### 1 семестр \(пока пусто\)$/m, "#### 1 семестр")
    .replace(/^#### /gm, "### ")
  if (!courses.startsWith("## Физика")) throw new Error("В навигации не найден список дисциплин.")
  const date = new Date(Math.max(...[...included.values()].map(({ mtime }) => mtime)))
  const updated = Intl.DateTimeFormat("ru-RU", {
    dateStyle: "long",
    timeZone: "Europe/Moscow",
  }).format(date)
  // Курсы: семестры 1–2 → I курс, 3–4 → II курс и т. д. Физику первому курсу пока не показываем.
  const roman = ["I", "II", "III", "IV"]
  const perCourse = [[], [], [], []]
  for (const block of courses.split(/\n(?=## )/)) {
    const [head, ...rest] = block.split(/\n(?=### )/)
    const discipline = head.split("\n")[0]
    const intro = head
      .split("\n")
      .slice(1)
      .join("\n")
      .replace(/^-{3,}\s*$/gm, "")
      .trim()
    for (const part of rest) {
      const semester = Number(/^### (\d+) семестр/.exec(part)?.[1])
      if (!semester) continue
      const course = Math.ceil(semester / 2) - 1
      if (course < 0 || course > 3) continue
      if (course === 0 && /^## Физика/.test(discipline)) continue
      // Семестр и так ясен из курса: строку «### N семестр» на странице курса не показываем.
      const body = part
        .replace(/^-{3,}\s*$/gm, "")
        .replace(/^### \d+ семестр.*$/m, "")
        .trim()
      const list = perCourse[course]
      const last = list[list.length - 1]
      if (last?.discipline === discipline) last.parts.push(body)
      else list.push({ discipline, intro, parts: [body] })
    }
  }
  perCourse.forEach((list, i) => {
    const lines = [
      "---",
      `title: ${roman[i]} курс`,
      `description: Конспекты ${roman[i]} курса.`,
      "---",
      "",
    ]
    if (!list.length) lines.push("*Здесь пока пусто: материалы этого курса ещё впереди.*", "")
    list.forEach(({ discipline, intro, parts }, n) => {
      if (n > 0) lines.push("---", "")
      lines.push(discipline, "")
      if (intro) lines.push(intro, "")
      for (const part of parts) lines.push(part, "")
    })
    setFile(`курс-${i + 1}.md`, Buffer.from(lines.join("\n")))
  })

  // Главная: четыре таблички курсов. Оформление и анимацию добавляет скрипт сайта.
  setFile(
    "index.md",
    Buffer.from(
      [
        "---",
        "title: База ВШЭ — Физика",
        "description: Студенческие конспекты по физике и математике.",
        "---",
        "",
        ...roman.map((r, i) => `- [[курс-${i + 1}|${r}]]`),
        "",
        "Последнее обновление материалов — " + updated,
        "",
      ].join("\n"),
    ),
  )

  const current = new Map()
  if (existsSync(content)) {
    await walk(content, "", async (relative, absolute) =>
      current.set(normalize(relative), await readFile(absolute)),
    )
  }
  const exported = new Map([...included].map(([name, file]) => [renamed.get(name) ?? name, file]))
  if (exported.size !== included.size) throw new Error("Совпадающие имена файлов после сокращения.")
  const names = [...exported.keys()].sort(compare)
  const added = names.filter((name) => !current.has(name))
  const changed = names.filter(
    (name) => current.has(name) && !current.get(name).equals(exported.get(name).bytes),
  )
  const removed = [...current.keys()].filter((name) => !exported.has(name)).sort(compare)

  printSection("Добавится", added)
  printSection("Изменится", changed)
  printSection("Удалится", removed)
  printSection("Материалы в content", names)
  printSection(
    "Исключено",
    [...excluded].sort(([a], [b]) => compare(a, b)).map(([name, reason]) => name + " — " + reason),
  )
  printSection("Технически изменённые копии заметок", changes.sort(compare))
  printSection(
    "Имена, сокращённые для Linux",
    [...renamed].map(([source, copy]) => source + " → " + copy),
  )
  printSection("Ссылки на исключённые материалы", withheld)
  printSection("Ссылки на отсутствующие файлы", missing)
  printSection("Внешние вложения, требующие проверки", externalAssets)
  console.log(
    "\nЗаметки из источника: " +
      notes.length +
      ". Вложения: " +
      (names.length - notes.length - 1) +
      ". Сгенерированных главных страниц: 5.",
  )

  if (!values.apply || !(added.length || changed.length || removed.length)) return
  const temp = await mkdtemp(path.join(project, ".content-export-"))
  const staging = path.join(temp, "new")
  const backup = path.join(temp, "previous")
  try {
    await mkdir(staging)
    for (const [name, { bytes }] of exported) {
      const dest = path.join(staging, name)
      await mkdir(path.dirname(dest), { recursive: true })
      await writeFile(dest, bytes, { flag: "wx" })
    }
    if (existsSync(content)) await rename(content, backup)
    try {
      await rename(staging, content)
    } catch (error) {
      if (existsSync(backup)) await rename(backup, content)
      throw error
    }
  } finally {
    // If restoring the old directory failed, keep the backup for manual recovery.
    if (existsSync(content) || !existsSync(backup)) await rm(temp, { recursive: true, force: true })
  }
  console.log("Обновлён локальный каталог content.")
}

const lock = path.join(project, ".content-export-lock")
let locked = false
try {
  if (values.apply) {
    await mkdir(lock)
    locked = true
  }
  await main()
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
} finally {
  if (locked) await rm(lock, { recursive: true, force: true })
}
