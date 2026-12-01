import { readFile, readdir } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { fromHtml } from "hast-util-from-html"

const project = fileURLToPath(new URL("../", import.meta.url))
const output = path.resolve(project, process.argv[2] ?? "public")
const origin = "https://local-preview.invalid"
const contentIndex = "static/contentIndex.json"
const problems = new Set()
const pages = new Map()
const files = new Set()
let math = 0
let callouts = 0
let localLinks = 0
let images = 0

function readNodes(node, visit) {
  if (node.type === "element") visit(node)
  for (const child of node.children ?? []) readNodes(child, visit)
}

async function readOutput(dir = "") {
  for (const entry of await readdir(path.join(output, dir), { withFileTypes: true })) {
    const name = path.posix.join(dir, entry.name)
    if (entry.isSymbolicLink()) problems.add("Символическая ссылка в сборке: " + name)
    else if (entry.isDirectory()) await readOutput(name)
    else files.add(name.normalize("NFC"))
  }
}

function getTarget(url) {
  const name = decodeURIComponent(url.pathname.slice(1)).normalize("NFC")
  if (name === "" || name.endsWith("/")) return name + "index.html"
  if (files.has(name)) return name
  if (files.has(name + ".html")) return name + ".html"
  return name + "/index.html"
}

await readOutput()
for (const filename of files) {
  if (!filename.endsWith(".html") || filename === "404.html") continue
  const source = await readFile(path.join(output, filename), "utf8")
  // Check before parsing: HTML parsers silently close a paragraph at a nested div.
  let paragraph = false
  for (const [tag] of source.matchAll(
    /<p\b[^>]*>|<\/p>|<div\b[^>]*\bclass="[^"]*\bmath-block\b[^"]*"/g,
  )) {
    if (tag === "</p>") paragraph = false
    else if (tag.startsWith("<p")) paragraph = true
    else if (paragraph) problems.add("Блочная формула внутри абзаца: " + filename)
  }
  const ids = new Set()
  const refs = []
  let isQuartz = false
  readNodes(fromHtml(source), ({ tagName, properties }) => {
    if (tagName === "body" && properties.dataSlug !== undefined) isQuartz = true
    if (properties.id) ids.add(properties.id)
    const classes = properties.className ?? []
    if (classes.includes("katex")) math++
    if (classes.includes("callout")) callouts++
    if (
      classes.includes("katex-error") ||
      classes.includes("math-error") ||
      tagName === "mjx-merror"
    ) {
      problems.add("Ошибка LaTeX: " + filename + " · " + (properties.title ?? ""))
    }
    if (classes.includes("broken") && tagName === "a") {
      problems.add("Quartz не распознал ссылку: " + filename + " → " + properties.href)
    }
    const attributes = ["href"]
    if (
      ["img", "script", "iframe", "video", "audio", "source", "track", "embed"].includes(tagName)
    ) {
      attributes.push("src")
    }
    if (tagName === "video") attributes.push("poster")
    for (const attr of attributes) {
      if (typeof properties[attr] === "string") refs.push({ ref: properties[attr], tagName, attr })
    }
    if (tagName === "object" && typeof properties.data === "string") {
      refs.push({ ref: properties.data, tagName, attr: "data" })
    }
  })
  if (
    isQuartz &&
    /(?:obsidian:\/\/|file:\/\/|\/Users\/|https:\/\/chatgpt\.com\/share\/|%%[\s\S]{1,300}?%%)/i.test(
      source,
    )
  ) {
    problems.add("Служебный фрагмент в странице: " + filename)
  }
  pages.set(filename, { ids, refs })
}

for (const [filename, { refs }] of pages) {
  const route = ("/" + filename.split("/").map(encodeURIComponent).join("/"))
    .replace(/\/index\.html$/, "/")
    .replace(/\.html$/, "")
  for (const { ref, tagName, attr } of refs) {
    if (ref === "" || ref === "#" || ref.startsWith("data:") || /^mailto:/i.test(ref)) continue
    const url = new URL(ref, origin + route)
    if (url.origin !== origin) continue
    const target = getTarget(url)
    if (
      tagName === "meta" ||
      (tagName === "link" && target.endsWith("/index.html") && ref.startsWith("https:"))
    )
      continue
    if (tagName === "a") localLinks++
    if (tagName === "img" || (tagName === "object" && attr === "data")) images++
    if (!files.has(target)) {
      problems.add("Файл отсутствует: " + filename + " → " + ref)
      continue
    }
    if (
      attr === "href" &&
      tagName === "a" &&
      url.hash &&
      pages.has(target) &&
      !pages.get(target).ids.has(decodeURIComponent(url.hash.slice(1)))
    ) {
      problems.add("Раздел отсутствует: " + filename + " → " + ref)
    }
  }
}

if (!pages.has("index.html")) problems.add("Нет главной страницы.")
if (!files.has(contentIndex)) problems.add("Нет поискового индекса.")
if (files.has(contentIndex)) {
  const index = JSON.parse(await readFile(path.join(output, contentIndex), "utf8"))
  console.log("Страниц в поисковом индексе:", Object.keys(index).length)
}
console.log(
  "HTML:",
  pages.size,
  "· внутренних ссылок:",
  localLinks,
  "· изображений:",
  images,
  "· формул:",
  math,
  "· callouts:",
  callouts,
)
for (const problem of problems) console.error(problem)
if (problems.size > 0) {
  console.error("Найдено проблем:", problems.size)
  process.exitCode = 1
}
