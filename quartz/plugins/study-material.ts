import type { Element, ElementContent, Root } from "hast"
import type { VFile } from "vfile"
import { visit } from "unist-util-visit"
import type { QuartzTransformerPluginInstance } from "./types"
import { studyCatalog, type StudyLink } from "./study-catalog"
import {
  collectFlashcards,
  markHubTiles,
  nestProofs,
  openStatements,
  retitle,
  tidyNoteHeader,
} from "./study-extras"

export type TicketRow = { slug: string; number: number }

declare module "vfile" {
  interface DataMap {
    ticketRows: TicketRow[]
    studyLinks: StudyLink[]
    paragraphNumber: string
  }
}

function isElement(node: { type: string }): node is Element {
  return node.type === "element"
}

// Quartz's math transformer can place a display-math div inside a paragraph when
// text follows an Obsidian single-line display formula. Split that invalid HTML
// before the browser reparses it and turns the surrounding text into grid items.
function repairMathParagraphs(tree: Root) {
  function repair(parent: Root | Element) {
    for (let i = 0; i < parent.children.length; i++) {
      const node = parent.children[i]
      if (!isElement(node)) continue
      repair(node)
      if (node.tagName !== "p") continue
      const paragraph: Element = node
      const isBlockMath = (child: ElementContent) =>
        isElement(child) &&
        child.tagName === "div" &&
        (child.properties.className as string[] | undefined)?.includes("math-block")
      if (!node.children.some(isBlockMath)) continue

      const replacement: Element[] = []
      let inline: ElementContent[] = []
      let firstParagraph = true
      function flush() {
        if (inline.some((child) => child.type !== "text" || child.value.trim())) {
          replacement.push({
            ...paragraph,
            properties: firstParagraph
              ? paragraph.properties
              : { ...paragraph.properties, id: undefined },
            children: inline,
          })
          firstParagraph = false
        }
        inline = []
      }
      for (const child of node.children) {
        if (isElement(child) && isBlockMath(child)) {
          flush()
          replacement.push(child)
        } else {
          inline.push(child)
        }
      }
      flush()
      parent.children.splice(i, 1, ...replacement)
      i += replacement.length - 1
    }
  }
  repair(tree)
}

function markTicketLists(tree: Root, file: VFile) {
  const page = file.data.slug
  const ticketFolder = /\/билеты(?:-\d+-семестр)?\//
  if (!page?.startsWith("материал/") || ticketFolder.test(page)) return
  const folder = page.slice(0, page.lastIndexOf("/"))
  // These module hubs keep tickets next to their chapter notes.
  const flatTicketHub = /^материал\/линал\/([34])-модуль\/2-\1-линал$/.test(page)
  const rows = new Map<string, number>()
  const marked = new Set<Element>()
  const lines = String(file.value).split("\n")

  const register = (link: Element, fallback?: number, inFlatTicketSection = false) => {
    const slug = link.properties["data-slug"]
    if (
      typeof slug !== "string" ||
      marked.has(link) ||
      (link.properties.className as string[] | undefined)?.includes("broken")
    )
      return
    const name = slug.slice(slug.lastIndexOf("/") + 1)
    const targetFolder = slug.slice(0, slug.lastIndexOf("/"))
    const explicit = /^(?:(?:ам-)?билет-)?(\d+)(?:[.-]|$)/.exec(name)
    const inTicketFolder =
      slug.startsWith(folder + "/") && slug.slice(folder.length).search(ticketFolder) === 0
    const flatTicket = inFlatTicketSection && slug !== page && targetFolder === folder
    const physicsTicket =
      page.endsWith("/0.-3-модуль-физика") &&
      targetFolder === folder &&
      explicit
    const number = physicsTicket ? Number(explicit[1]) : (fallback ?? Number(explicit?.[1]))
    if (
      (!inTicketFolder && !flatTicket && !physicsTicket) ||
      !Number.isSafeInteger(number) ||
      number < 1
    )
      return
    marked.add(link)
    if (!rows.has(slug)) rows.set(slug, number)
  }

  let inFlatTicketSection = false
  visit(tree, "element", (node) => {
    if (node.tagName === "h2")
      inFlatTicketSection = flatTicketHub && node.properties.id === "по-билетам"
    if (node.tagName !== "ol") return
    let number = Number(node.properties.start ?? 1)
    for (const item of node.children) {
      if (!isElement(item) || item.tagName !== "li") continue
      const line = item.position?.start.line
      const manual = line && /^\s*(\d+)[.)]\s/.exec(lines[line - 1] ?? "")
      if (manual) number = Number(manual[1])
      visit(item, "element", (link) => {
        if (link.tagName === "a") register(link, number, inFlatTicketSection)
      })
      number++
    }
  })

  visit(tree, "element", (link) => {
    if (link.tagName === "a") register(link)
  })
  if (rows.size < 2) return
  file.data.ticketRows = [...rows].map(([slug, number]) => ({ slug, number }))
  visit(tree, "element", (link, index, parent) => {
    if (!marked.has(link) || !parent || index === undefined) return
    parent.children.splice(index + 1, 0, {
      type: "element",
      tagName: "span",
      properties: { className: ["ticket-progress"], dataTicket: link.properties["data-slug"] },
      children: [],
    })
    return index + 2
  })
}

function collectStudyLinks(tree: Root, file: VFile) {
  const links: StudyLink[] = []
  const seen = new Set<string>()
  let section: string | undefined
  visit(tree, "element", (node) => {
    if (node.tagName === "h2" && typeof node.properties.id === "string")
      section = node.properties.id
    if (
      node.tagName !== "a" ||
      (node.properties.className as string[] | undefined)?.includes("broken")
    )
      return
    const slug = node.properties["data-slug"]
    if (typeof slug !== "string" || !slug.startsWith("материал/") || seen.has(slug)) return
    seen.add(slug)
    const home = file.data.slug === "index" || /^курс-\d+$/.test(file.data.slug ?? "")
    links.push({ slug, ...(home && section ? { section } : {}) })
  })
  if (links.length) file.data.studyLinks = links
  const heading = /^#{1,6}\s+§\s*(\d+(?:\.\d+)+)/m.exec(String(file.value))
  if (heading) file.data.paragraphNumber = heading[1]
}

export const StudyMaterial: QuartzTransformerPluginInstance = {
  name: "StudyMaterial",
  htmlPlugins() {
    return [
      () => (tree: Root, file: VFile) => {
        repairMathParagraphs(tree)
        markTicketLists(tree, file)
        collectStudyLinks(tree, file)
        collectFlashcards(tree, file)
        openStatements(tree, file)
        tidyNoteHeader(tree, file)
        markHubTiles(tree, file)
        retitle(file)
      },
    ]
  },
  renderTransforms() {
    return { after: [nestProofs] }
  },
  extendContentIndex({ ctx, entry }) {
    if (!ctx.trie) return
    let index = catalogCache.get(ctx.trie)
    if (!index) {
      const files = ctx.trie.entries().flatMap(([, node]) => (node.data ? [node.data] : []))
      const catalog = studyCatalog(files)
      const ranks = new Map<string, number>()
      for (const file of files) {
        for (const row of file.ticketRows ?? []) {
          if (!ranks.has(row.slug)) ranks.set(row.slug, row.number)
        }
      }
      index = { catalog, ranks }
      catalogCache.set(ctx.trie, index)
    }
    const ticketNumber = index.ranks.get(entry.slug)
    const studyOrder = index.catalog.order.get(entry.slug)
    const paragraphNumber = index.catalog.notes.get(entry.slug)?.paragraphNumber
    return {
      ...(ticketNumber !== undefined ? { ticketNumber } : {}),
      ...(studyOrder !== undefined ? { studyOrder } : {}),
      ...(paragraphNumber ? { paragraphNumber } : {}),
    }
  },
}
const catalogCache = new WeakMap<
  object,
  {
    catalog: ReturnType<typeof studyCatalog>
    ranks: Map<string, number>
  }
>()
