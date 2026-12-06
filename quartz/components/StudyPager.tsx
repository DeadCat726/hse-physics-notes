import type { QuartzComponent } from "./types"
import type { QuartzPluginData } from "../plugins/vfile"
import { type FullSlug, resolveRelative } from "../util/path"
import { studyCatalog } from "../plugins/study-catalog"

type Neighbours = { prev?: string; next?: string }
const cache = new WeakMap<
  object,
  { around: Map<string, Neighbours>; titles: Map<string, string> }
>()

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
  for (const [slug, note] of catalog.notes)
    titles.set(slug, String(note.frontmatter?.title ?? slug))
  found = { around, titles }
  cache.set(allFiles, found)
  return found
}

/** Fixed buttons in the bottom corners: previous and next paragraph, topic or ticket. */
export const StudyPager: QuartzComponent = ({ fileData, allFiles }) => {
  const current = fileData.slug
  if (!current?.startsWith("материал/")) return null
  const { around, titles } = sequences(allFiles)
  const { prev, next } = around.get(current) ?? {}
  if (!prev && !next) return null
  const link = (target: string, side: "prev" | "next") => (
    <a
      class={`study-pager-${side}`}
      href={resolveRelative(current, target as FullSlug)}
      title={titles.get(target)}
    >
      {side === "prev" && <span class="study-pager-arrow">←</span>}
      <span class="study-pager-title">{titles.get(target)}</span>
      {side === "next" && <span class="study-pager-arrow">→</span>}
    </a>
  )
  return (
    <nav class="study-pager" aria-label="Предыдущая и следующая страница">
      {prev && link(prev, "prev")}
      {next && link(next, "next")}
    </nav>
  )
}
