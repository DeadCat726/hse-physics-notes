import type { QuartzComponent } from "./types"
import type { QuartzPluginData } from "../plugins/vfile"
import { type FullSlug, resolveRelative } from "../util/path"
import { studyCatalog } from "../plugins/study-catalog"

type Neighbours = { prev?: string; next?: string }
type Sequences = {
  around: Map<string, Neighbours>
  titles: Map<string, string>
  labels: Map<string, string>
}
const cache = new WeakMap<object, Sequences>()

/** "§7.3 · Дифференцируемость многомерных…", "Билет 7 · Основные правила…", "7.09 · Кинематика точки…" */
function shortLabel(title: string, ticket?: number) {
  const rules: [RegExp, (m: RegExpExecArray) => string][] = [
    [/^§\s*(\S+)\s+/, (m) => "§" + m[1]],
    [/^(?:Матан Билет \S+ |АМ Билет |Билет )(\d+)\.\s*/, (m) => "Билет " + (ticket ?? m[1])],
    [/^Лекция (\d+\.\d+)\.\d{4}\.\s*/, (m) => m[1]],
    [/^(?:АМ|ДУ) (\d+)\.\s*/, (m) => "Тема " + m[1]],
  ]
  let number = ticket ? "Билет " + ticket : ""
  let rest = title
  for (const [re, make] of rules) {
    const m = re.exec(rest)
    if (!m) continue
    number = make(m)
    rest = rest.slice(m[0].length)
    break
  }
  const words = rest.split(/\s+/).filter(Boolean)
  const first = words.slice(0, 2)
  // "Дифференцирование и…" reads badly: drop a dangling preposition or conjunction.
  if (first.length > 1 && first[1].length <= 2) first.pop()
  const head = first.join(" ").replace(/[.,:;]$/, "")
  const text = head + (words.length > 2 ? "…" : "")
  return number ? `${number} · ${text}` : text
}

/** A hand-drawn arrow, like ochre on a cave wall. */
const RockArrow = ({ side }: { side: "prev" | "next" }) => (
  <svg class="study-pager-arrow" viewBox="0 0 40 20" width="30" height="15" aria-hidden="true">
    <g transform={side === "prev" ? "translate(40 0) scale(-1 1)" : undefined}>
      <path d="M3 10.6 C9 9.4 15 11.2 21 9.8 S30 10.4 33.5 10" />
      <path d="M26.5 4.2 C29.4 6.4 31.6 8.2 34.6 10.1 C31.4 11.8 29.2 13.6 26.2 16.1" />
      <path d="M5 8.2 L3.2 10.5 L5.4 12.6" />
    </g>
  </svg>
)

/**
 * Sequences in study order: tickets by their numbers in a ticket list, everything else in the
 * order its hub lists it. A page gets the neighbours of the first sequence it is in.
 */
function sequences(allFiles: QuartzPluginData[]) {
  let found = cache.get(allFiles)
  if (found) return found
  const catalog = studyCatalog(allFiles)
  const ticketLists = allFiles.filter((f) => (f.ticketRows?.length ?? 0) >= 2)
  const ticketHubs = new Set(ticketLists.map((f) => f.slug as string))
  const runs: string[][] = []
  const ticketNumbers = new Map<string, number>()
  for (const list of ticketLists)
    for (const row of list.ticketRows!)
      if (!ticketNumbers.has(row.slug)) ticketNumbers.set(row.slug, row.number)
  for (const list of ticketLists)
    runs.push([...list.ticketRows!].sort((a, b) => a.number - b.number).map((r) => r.slug))
  for (const [slug, hub] of catalog.hubs) {
    const course = slug.split("/").slice(0, 2).join("/") + "/"
    const run: string[] = []
    for (const { slug: target } of hub.studyLinks ?? []) {
      if (
        target === slug ||
        !target.startsWith(course) ||
        !catalog.notes.has(target) ||
        catalog.hubs.has(target) ||
        ticketHubs.has(target) ||
        run.includes(target)
      )
        continue
      run.push(target)
    }
    runs.push(run)
  }
  const around = new Map<string, Neighbours>()
  for (const run of runs)
    run.forEach((slug, i) => {
      if (!around.has(slug)) around.set(slug, { prev: run[i - 1], next: run[i + 1] })
    })
  const titles = new Map<string, string>()
  const labels = new Map<string, string>()
  for (const [slug, note] of catalog.notes) {
    const title = String(note.frontmatter?.title ?? slug)
    titles.set(slug, title)
    labels.set(slug, shortLabel(title, ticketNumbers.get(slug)))
  }
  found = { around, titles, labels }
  cache.set(allFiles, found)
  return found
}

/** Fixed buttons in the bottom corners: previous and next paragraph, topic or ticket. */
export const StudyPager: QuartzComponent = ({ fileData, allFiles }) => {
  const current = fileData.slug
  if (!current?.startsWith("материал/")) return null
  const { around, titles, labels } = sequences(allFiles)
  const { prev, next } = around.get(current) ?? {}
  if (!prev && !next) return null
  const link = (target: string, side: "prev" | "next") => (
    <a
      class={`study-pager-${side}`}
      href={resolveRelative(current, target as FullSlug)}
      title={titles.get(target)}
      aria-label={(side === "prev" ? "Назад: " : "Дальше: ") + titles.get(target)}
    >
      {side === "prev" && <RockArrow side="prev" />}
      {side === "prev" && (
        <span class="study-pager-plain" aria-hidden="true">
          ←
        </span>
      )}
      <span class="study-pager-title">{labels.get(target)}</span>
      {side === "next" && (
        <span class="study-pager-plain" aria-hidden="true">
          →
        </span>
      )}
      {side === "next" && <RockArrow side="next" />}
    </a>
  )
  return (
    <nav class="study-pager" aria-label="Предыдущая и следующая страница">
      {prev && link(prev, "prev")}
      {next && link(next, "next")}
    </nav>
  )
}
