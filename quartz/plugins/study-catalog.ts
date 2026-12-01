import type { QuartzPluginData } from "./vfile"

export type StudyLink = { slug: string; section?: string }

export function studyCatalog(files: QuartzPluginData[]) {
  const notes = new Map(
    files.flatMap((file) =>
      file.slug && file.relativePath?.endsWith(".md") ? [[file.slug as string, file] as const] : [],
    ),
  )
  const home = notes.get("index")
  const courseSections = new Map<string, string>()
  const hubs = new Map<string, QuartzPluginData>()
  const routes = new Map<string, QuartzPluginData>()
  const order = new Map<string, number>()

  const folderOf = (slug: string) => slug.slice(0, slug.lastIndexOf("/"))
  for (const { slug, section } of home?.studyLinks ?? []) {
    const hub = notes.get(slug)
    if (!hub || !slug.startsWith("материал/")) continue
    const course = slug.split("/").slice(0, 2).join("/")
    if (section) courseSections.set(course, section)
    hubs.set(slug, hub)
    routes.set(folderOf(slug), hub)
  }

  for (const [slug, hub] of hubs) {
    const course = slug.split("/").slice(0, 2).join("/") + "/"
    for (const [position, { slug: target }] of (hub.studyLinks ?? []).entries()) {
      if (target === slug || !target.startsWith(course) || !notes.has(target) || hubs.has(target))
        continue
      if (!order.has(target)) order.set(target, position + 1)
      // A semester hub can also organize another module or a child folder.
      const folder = folderOf(target)
      if (!routes.has(folder)) routes.set(folder, hub)
    }
  }

  for (const file of notes.values()) {
    if (!file.slug) continue
    for (const { slug } of file.ticketRows ?? []) {
      if (notes.has(slug) && !routes.has(folderOf(slug))) routes.set(folderOf(slug), file)
    }
  }

  return { notes, hubs, routes, courseSections, order }
}
