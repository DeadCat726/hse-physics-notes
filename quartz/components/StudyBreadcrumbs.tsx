import type { QuartzComponent } from "./types"
import { type FullSlug, resolveRelative, slugifyFilePath } from "../util/path"
import { studyCatalog } from "../plugins/study-catalog"

const catalogs = new WeakMap<object, ReturnType<typeof studyCatalog>>()

export const StudyBreadcrumbs: QuartzComponent = ({ fileData, allFiles, ctx }) => {
  const current = fileData.slug
  if (!current || current === "index" || current === "404") return null
  let catalog = catalogs.get(allFiles)
  if (!catalog) {
    catalog = studyCatalog(allFiles)
    catalogs.set(allFiles, catalog)
  }

  const source = fileData.relativePath ? slugifyFilePath(fileData.relativePath) : current
  const parts = source.split("/")
  const folder = parts.slice(0, -1)
  const names = fileData.relativePath?.split("/") ?? parts
  const seen = new Set<string>()
  const crumbs: { title: string; href: string }[] = []
  const add = (title: string, slug: string) => {
    if (seen.has(slug) || slug === current || !ctx.allSlugs.includes(slug as FullSlug)) return
    seen.add(slug)
    const href = resolveRelative(current, slug as FullSlug)
    // "Матан" (the course on the home page) and "Матан" (its hub): keep one crumb, the hub.
    const last = crumbs[crumbs.length - 1]
    if (last?.title === title) {
      last.href = href
      return
    }
    crumbs.push({ title, href })
  }

  // «Главная» ведёт на страницу своего курса; к табличкам курсов — со страницы курса.
  let home = "index"
  if (parts[0] === "материал") {
    let hubSlug: string = current
    for (let i = folder.length; i > 0; i--) {
      const hub = catalog.routes.get(folder.slice(0, i).join("/"))
      if (hub?.slug) {
        hubSlug = hub.slug
        break
      }
    }
    const courseSection =
      catalog.hubHomes.get(hubSlug) ??
      catalog.hubHomes.get(current) ??
      catalog.courseSections.get(parts.slice(0, 2).join("/"))
    if (courseSection) home = courseSection.page
    add("Главная", home)
  } else add("Главная", home)
  for (let i = 0; i < folder.length; i++) {
    const section = folder.slice(0, i + 1).join("/")
    const editorialHub = catalog.routes.get(section)
    const hub = editorialHub ?? catalog.notes.get(section + "/index")
    if (hub?.slug) add(names[i], hub.slug)
  }

  return (
    <nav class="study-breadcrumbs" aria-label="Навигация по конспектам">
      {crumbs.map(({ title, href }) => (
        <a key={href} href={href}>
          {title}
        </a>
      ))}
      <span aria-current="page">{fileData.frontmatter?.title}</span>
    </nav>
  )
}

// The site's style (see skins/*.scss): set on <html> in <head>, before the page paints, so a
// reader of «Вавилонская школа» never sees a flash of «Вики». Default — «Вики» in the light theme.
StudyBreadcrumbs.beforeDOMLoaded = `(function () {
  var skin = null
  try { skin = localStorage.getItem("hse-physics:skin") } catch (e) {}
  var known = ["wiki", "babylon"]
  document.documentElement.setAttribute("data-skin", known.indexOf(skin) >= 0 ? skin : "wiki")
  // First visit: the light theme, whatever the system prefers. Later the reader's choice stays.
  try {
    if (!localStorage.getItem("theme")) {
      localStorage.setItem("theme", "light")
      document.documentElement.setAttribute("saved-theme", "light")
    }
  } catch (e) {}
})()`
