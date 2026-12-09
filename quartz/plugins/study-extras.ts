import path from "node:path"
import type { Element, ElementContent, Root, RootContent } from "hast"
import type { VFile } from "vfile"
import { toHtml } from "hast-util-to-html"

/**
 * Textbook design draft: tidy note headers, open statements by default and collect
 * definition flashcards. Runs inside StudyMaterial's html plugin.
 */

export type Flashcard = {
  id: string
  /** HTML of the card's front side: the term or the section it comes from. */
  front: string
  /** HTML of the definition. Relative links start with `__ROOT__/`. */
  back: string
  anchor?: string
}

declare module "vfile" {
  interface DataMap {
    flashcards: Flashcard[]
    /** Theorem statements of the courses with a statement deck. */
    theoremCards: Flashcard[]
    flashcardCourse: string
    hasNoteHeading: boolean
    hasFoldableTheorems: boolean
  }
}

export type FlashcardCourse = {
  /** Deck file name: `flashcards/<key>.json`; statements go to `<key>-theorems.json`. */
  key: string
  title: string
  kinds: string[]
  /** Also collect theorem statements into a second deck. */
  theorems?: boolean
  /** Only pages whose slug matches take part (ДУ: topic notes, not dated lectures). */
  only?: RegExp
}

/** Courses with a definition deck. Key: the course folder's slug. */
export const FLASHCARD_COURSES: Record<string, FlashcardCourse> = {
  матан: { key: "matan", title: "Матанализ", kinds: ["definition"], theorems: true },
  линал: { key: "linal", title: "Линейная алгебра", kinds: ["definition"], theorems: true },
  "дифференциальные-уравнения": {
    key: "du",
    title: "Дифференциальные уравнения",
    kinds: ["definition"],
    only: /\/по-темам\//,
  },
}

/** The statement deck of a course: its key and title. */
export const theoremDeckKey = (key: string) => key + "-theorems"

/** Callouts that open by default. Self-check only folds collapsible theorems. */
const STATEMENT_KINDS = new Set(["theorem", "definition"])
const GENERIC_TITLE = /^\s*(?:\d+°\.\s*)?(?:определени[ея]|definition|формулировка)\s*$/i
/** Theorem titles that say nothing: the card takes its name from the heading. */
const GENERIC_STATEMENT =
  /^\s*(?:\d+°\.\s*)?(?:формулировка|утверждение|теорема|лемма|обоснование|корректность)(?:\s*\(без доказательства\)|:\s*формулировка)?\s*$/i
const COROLLARY = /^\s*(?:формулировка\s*\(\s*следствие\s*\)|следствие)\s*$/i

const isElement = (node: unknown): node is Element =>
  typeof node === "object" && node !== null && (node as Element).type === "element"
const classesOf = (node: Element) => {
  const value = node.properties?.className
  return Array.isArray(value)
    ? value.map(String)
    : typeof value === "string"
      ? value.split(" ")
      : []
}
const hasClass = (node: Element, name: string) => classesOf(node).includes(name)
const calloutType = (node: Element) => {
  const value = node.properties?.dataCallout ?? node.properties?.["data-callout"]
  return typeof value === "string" ? value : undefined
}

/** Obsidian block wrappers (`div.el-p > p`) hide the real block. */
function unwrap(node: Element): Element {
  if (node.tagName !== "div" || !classesOf(node).some((c) => c.startsWith("el-"))) return node
  return node.children.find(isElement) ?? node
}

/** `raw` nodes (HTML strings from plugins) are not in hast's own node types. */
type Raw = { type: "raw"; value: string }
const isRaw = (node: unknown): node is Raw => (node as { type?: string })?.type === "raw"

function textOf(node: Element | RootContent | ElementContent): string {
  if (node.type === "text") return node.value
  if (isRaw(node)) return node.value.replace(/<[^>]+>/g, "")
  if (!isElement(node)) return ""
  if (hasClass(node, "katex-mathml")) return ""
  return node.children.map(textOf).join("")
}

/** The body of the note: the root, or the preview wrapper if it is already there. */
function noteBody(tree: Root): Root | Element {
  const elements = tree.children.filter(isElement)
  if (elements.length === 1 && hasClass(elements[0], "markdown-preview-view")) return elements[0]
  return tree
}

/**
 * The note starts with a link to its hub and a rule (`[[3-МАТАН]]`, `___`). Breadcrumbs
 * already lead there, so the site drops both. The note's own H1 becomes the page title, and an
 * italic line right above it (the chapter) becomes its eyebrow.
 */
export function tidyNoteHeader(tree: Root, file: VFile) {
  const slug = file.data.slug
  if (!slug || slug === "index" || !slug.startsWith("материал/")) return
  const body = noteBody(tree)
  const children = body.children as (RootContent | ElementContent)[]
  const blocks = () =>
    children.flatMap((child, index) => (isElement(child) ? [{ child, index }] : []))

  const first = blocks()[0]
  if (first) {
    const block = unwrap(first.child)
    const links = block.children.filter(isElement)
    const loose = block.children
      .filter((c) => c.type === "text")
      .map((c) => textOf(c))
      .join("")
    const onlyHubLink =
      block.tagName === "p" &&
      links.length === 1 &&
      links[0].tagName === "a" &&
      hasClass(links[0], "internal") &&
      /^[\s←→]*$/.test(loose)
    if (onlyHubLink) {
      children.splice(first.index, 1)
      const next = blocks()[0]
      if (next && unwrap(next.child).tagName === "hr") children.splice(next.index, 1)
    }
  }

  const head = blocks().slice(0, 4)
  const h1 = head.findIndex(({ child }) => unwrap(child).tagName === "h1")
  if (h1 === -1) return
  const heading = unwrap(head[h1].child)
  heading.properties.className = [...classesOf(heading), "note-heading"]
  file.data.hasNoteHeading = true
  const before = h1 > 0 ? unwrap(head[h1 - 1].child) : undefined
  const onlyEmphasis =
    before?.tagName === "p" &&
    before.children.filter(isElement).length === 1 &&
    before.children.find(isElement)?.tagName === "em" &&
    before.children.every((c) => isElement(c) || textOf(c).trim() === "")
  if (before && onlyEmphasis) before.properties.className = [...classesOf(before), "note-eyebrow"]
}

/** Readable titles for tabs, breadcrumbs, the explorer and search. */
export function retitle(file: VFile) {
  const frontmatter = file.data.frontmatter
  const title = frontmatter?.title
  if (!frontmatter || typeof title !== "string") return
  let next = title
  const matan = /^(\d+)-МАТАН$/.exec(title)
  const linal = /^\d+-(\d+) ЛИНАЛ$/.exec(title)
  if (matan) next = `Матанализ · ${matan[1]} семестр`
  else if (linal) next = `Линал · ${linal[1]} модуль`
  else if (file.data.paragraphNumber && !title.startsWith("§"))
    next = `§${file.data.paragraphNumber} ${title}`
  frontmatter.title = next
}

/**
 * Theorem and definition callouts fold in the vault (`[!theorem]-`). On the site the statement
 * is open; only proofs stay folded. Self-check mode folds collapsible theorems on the client.
 */
export function openStatements(tree: Root, file: VFile) {
  const visit = (node: Root | Element) => {
    for (const child of node.children) {
      if (!isElement(child)) continue
      const type = calloutType(child)
      if (type && STATEMENT_KINDS.has(type) && hasClass(child, "callout")) {
        if (type === "theorem" && hasClass(child, "is-collapsible")) {
          file.data.hasFoldableTheorems = true
        }
        child.properties.className = [
          ...classesOf(child).filter((c) => c !== "is-collapsed"),
          "is-statement",
        ]
        for (const part of child.children) {
          if (isRaw(part))
            part.value = part.value.replace("callout-fold is-collapsed", "callout-fold")
          if (isElement(part) && hasClass(part, "callout-title")) {
            for (const icon of part.children) {
              if (isElement(icon) && hasClass(icon, "callout-fold"))
                icon.properties.className = classesOf(icon).filter((c) => c !== "is-collapsed")
            }
          }
        }
      }
      visit(child)
    }
  }
  visit(tree)
}

function calloutTitle(node: Element): string {
  for (const part of node.children) {
    if (isRaw(part)) {
      const match = /callout-title-inner">([\s\S]*?)<\/div>/.exec(part.value)
      if (match) return match[1].replace(/^<p>|<\/p>$/g, "").trim()
    }
    if (isElement(part) && hasClass(part, "callout-title")) {
      const inner = part.children.find((c) => isElement(c) && hasClass(c, "callout-title-inner"))
      if (inner && isElement(inner)) return toHtml(inner.children, { allowDangerousHtml: true })
    }
  }
  return ""
}

/** Heading HTML without Quartz's collapse marker and anchor link, and without `1°.`. */
function headingHtml(heading: Element) {
  const children = structuredClone(heading.children).filter(
    (c) =>
      !(
        isElement(c) &&
        (hasClass(c, "heading-collapse-indicator") || c.properties?.role === "anchor")
      ),
  )
  const firstText = children.find((c) => c.type === "text")
  if (firstText && firstText.type === "text")
    firstText.value = firstText.value.replace(/^\s*\d+°\.\s*/, "")
  return toHtml(children, { allowDangerousHtml: true }).trim()
}

function firstStrong(node: Element): Element | undefined {
  for (const child of node.children) {
    if (!isElement(child)) continue
    if (child.tagName === "strong") return child
    const found = firstStrong(child)
    if (found) return found
  }
}

const external = /^(?:[a-z]+:|#|\/)/i
function rootRelative(node: Element, page: string) {
  const folder = path.posix.dirname(page)
  const walk = (el: Element) => {
    delete el.properties.id
    for (const attribute of ["src", "href", "data"]) {
      const value = el.properties[attribute]
      if (typeof value !== "string" || external.test(value)) continue
      el.properties[attribute] = "__ROOT__/" + path.posix.normalize(path.posix.join(folder, value))
    }
    for (const child of el.children) if (isElement(child)) walk(child)
  }
  walk(node)
}

function hash(value: string) {
  let h = 5381
  for (let i = 0; i < value.length; i++) h = ((h << 5) + h + value.charCodeAt(i)) | 0
  return (h >>> 0).toString(36)
}

const plain = (html: string) => html.replace(/<[^>]+>/g, "").trim()

/** «теореме о неявной функции» for the line «следствие к теореме …». */
function dative(front: string) {
  const text = plain(front)
  const cases: [string, string][] = [
    ["Теорема", "теореме"],
    ["Лемма", "лемме"],
    ["Утверждение", "утверждению"],
    ["Свойство", "свойству"],
    ["Критерий", "критерию"],
    ["Принцип", "принципу"],
    ["Признак", "признаку"],
  ]
  for (const [word, to] of cases) {
    // `\b` does not see Cyrillic letters: end the word by hand.
    const re = new RegExp("^(\\s*)" + word + "(?![а-яё])", "i")
    if (re.test(text)) return front.replace(re, "$1" + to)
  }
  return `«${front}»`
}

type Kind = "definition" | "theorem"

/**
 * A theorem card's front. A corollary keeps its own name, and the theorem it follows (the last
 * statement before it on the page) goes on a separate line: «следствие к теореме …».
 */
function theoremFront(
  title: string,
  headingFront: string,
  previous: string | undefined,
  file: VFile,
) {
  const titleText = plain(title)
  const headingText = plain(headingFront)
  const corollary =
    COROLLARY.test(titleText) ||
    ((!titleText || GENERIC_STATEMENT.test(titleText)) && /^следстви/i.test(headingText))
  if (!corollary) {
    if (titleText && !GENERIC_STATEMENT.test(titleText)) return { front: title, corollary }
    if (headingText) return { front: headingFront, corollary }
    return { front: String(file.data.frontmatter?.title ?? ""), corollary }
  }
  // Under the theorem's own heading the corollary has no name of its own.
  const sameHeading = previous !== undefined && headingText === plain(previous)
  const name = headingText && !sameHeading ? headingFront : "Следствие"
  const nameText = plain(name)
  // «Следствие из спектральной теоремы …» already says what it follows from.
  const ofWhat =
    previous && !/^следстви\S*\s+(?:из|к)\s/i.test(nameText) ? "к " + dative(previous) : ""
  const line = /^следстви/i.test(nameText) ? ofWhat : ofWhat && "следствие " + ofWhat
  return { front: line ? `${name}<span class="fc-of">${line}</span>` : name, corollary }
}

function definitionFront(title: string, headingFront: string, content: Element, file: VFile) {
  const titleText = plain(title)
  const headingText = plain(headingFront)
  const strong = firstStrong(content)
  if (titleText && !GENERIC_TITLE.test(titleText)) return title
  if (headingText && !GENERIC_TITLE.test(headingText)) return headingFront
  if (strong) return toHtml(strong.children, { allowDangerousHtml: true })
  return String(file.data.frontmatter?.title ?? "")
}

/** Same front twice on a page: number them, «Ортогональность · 1/2». Ids stay stable. */
function finishCards(cards: Flashcard[], key: string, slug: string) {
  const fronts = new Map<string, number>()
  for (const card of cards) fronts.set(card.front, (fronts.get(card.front) ?? 0) + 1)
  const used = new Map<string, number>()
  const seen = new Set<string>()
  return cards.map((card) => {
    const total = fronts.get(card.front) ?? 1
    let front = card.front
    if (total > 1) {
      const n = (used.get(card.front) ?? 0) + 1
      used.set(card.front, n)
      front += ` <span class="fc-part">· ${n}/${total}</span>`
    }
    let id = key + "-" + hash(slug + "|" + plain(front))
    while (seen.has(id)) id += "x"
    seen.add(id)
    return { ...card, id, front }
  })
}

/**
 * Definitions of the configured courses become flashcards; theorem statements of the courses
 * with `theorems` become a second deck. Ticket pages only repeat them.
 */
export function collectFlashcards(tree: Root, file: VFile) {
  const slug = file.data.slug
  if (!slug?.startsWith("материал/") || /\/билет/.test(slug)) return
  const course = slug.split("/")[1]
  const config = FLASHCARD_COURSES[course]
  if (!config || (config.only && !config.only.test(slug))) return

  const cards: Record<Kind, Flashcard[]> = { definition: [], theorem: [] }
  let heading: Element | undefined
  let lastTheorem: string | undefined
  const visit = (node: Root | Element) => {
    for (const child of node.children) {
      if (!isElement(child)) continue
      if (/^h[2-4]$/.test(child.tagName)) heading = child
      const type = calloutType(child)
      const kind: Kind | undefined = !type
        ? undefined
        : config.kinds.includes(type)
          ? "definition"
          : config.theorems && type === "theorem"
            ? "theorem"
            : undefined
      if (!kind || !hasClass(child, "callout")) {
        visit(child)
        continue
      }
      const content = child.children.find((c) => isElement(c) && hasClass(c, "callout-content"))
      if (!content || !isElement(content)) continue
      const title = calloutTitle(child)
      const headingFront = heading ? headingHtml(heading) : ""
      let front: string
      if (kind === "theorem") {
        const result = theoremFront(title, headingFront, lastTheorem, file)
        front = result.front
        if (!result.corollary) lastTheorem = front
      } else front = definitionFront(title, headingFront, content, file)
      const back = structuredClone(content)
      rootRelative(back, slug)
      cards[kind].push({
        id: "",
        front,
        back: toHtml(back.children, { allowDangerousHtml: true }),
        ...(typeof heading?.properties.id === "string" ? { anchor: heading.properties.id } : {}),
      })
    }
  }
  visit(tree)
  if (!cards.definition.length && !cards.theorem.length) return
  if (cards.definition.length)
    file.data.flashcards = finishCards(cards.definition, config.key, slug)
  if (cards.theorem.length)
    file.data.theoremCards = finishCards(cards.theorem, theoremDeckKey(config.key), slug)
  file.data.flashcardCourse = course
}

/** The first internal link of a list item, outside its nested lists. */
function leadLink(item: Element): Element | undefined {
  for (const child of item.children) {
    if (!isElement(child) || child.tagName === "ul" || child.tagName === "ol") continue
    if (child.tagName === "a" && hasClass(child, "internal")) return child
    const inner = leadLink(child)
    if (inner) return inner
  }
}

/**
 * Hub lists become clay tablets. Unpublished entries keep their place as plain text in a tablet
 * while the linked entries stay clickable. Notes with their own H1 keep regular lists.
 */
export function markHubTiles(tree: Root, file: VFile) {
  const slug = file.data.slug
  const coursePage = /^курс-\d+$/.test(slug ?? "")
  if (!(slug?.startsWith("материал/") || coursePage) || file.data.hasNoteHeading) return
  let hasTiles = false
  const visit = (node: Root | Element, nested: boolean) => {
    for (const child of node.children) {
      if (!isElement(child)) continue
      const isList = child.tagName === "ul" || child.tagName === "ol"
      if (isList && !nested) {
        const items = child.children.filter((c): c is Element => isElement(c) && c.tagName === "li")
        const leads = items.map(leadLink)
        const linked = leads.filter(Boolean).length
        if (coursePage ? linked > 0 && linked === items.length : linked >= 2) {
          hasTiles = true
          child.properties.className = [
            ...classesOf(child),
            "study-tiles",
            ...(coursePage ? [] : ["study-hub-tiles"]),
          ]
          let number = Number(child.properties.start ?? 1)
          items.forEach((item, i) => {
            const link = leads[i]
            item.properties.className = [
              ...classesOf(item),
              "study-tile",
              ...(link ? [] : ["study-tile-static"]),
            ]
            if (link) link.properties.className = [...classesOf(link), "study-tile-link"]
            if (child.tagName === "ol")
              item.children.unshift({
                type: "element",
                tagName: "span",
                properties: { className: ["study-tile-num"], ariaHidden: "true" },
                children: [{ type: "text", value: String(number++) }],
              })
          })
          continue
        }
      }
      visit(child, nested || isList)
    }
  }
  visit(tree, false)
  if (coursePage || !hasTiles) return

  const markLinks = (node: Root | Element) => {
    for (const child of node.children) {
      if (!isElement(child) || /^h[1-6]$/.test(child.tagName)) continue
      if (
        child.tagName === "a" &&
        hasClass(child, "internal") &&
        !hasClass(child, "study-tile-link") &&
        !hasClass(child, "tag-link") &&
        child.properties.role !== "anchor"
      ) {
        child.properties.className = [...classesOf(child), "study-hub-link"]
      }
      markLinks(child)
    }
  }
  markLinks(tree)
}

const PROOF_CONTEXT_CALLOUTS = new Set(["comment", "remark", "note", "info"])

/** Place a statement, its nearby explanation, and its proof in the same scroll. */
export function nestProofs(tree: Root) {
  const visit = (node: Root | Element) => {
    const children = node.children as (RootContent | ElementContent)[]
    let theorem: Element | undefined
    let theoremIndex = -1
    for (let i = 0; i < children.length; i++) {
      const child = children[i]
      if (!isElement(child)) {
        if (textOf(child).trim()) theorem = undefined
        continue
      }
      const block = unwrap(child)
      const kind = hasClass(block, "callout") ? calloutType(block) : undefined
      visit(child)
      if (kind === "theorem") {
        theorem = block
        theoremIndex = i
        continue
      }
      if (kind === "proof" && theorem) {
        let content = theorem.children.find(
          (c): c is Element => isElement(c) && hasClass(c, "callout-content"),
        )
        if (!content) {
          // A theorem written entirely in its title has no content element.
          content = {
            type: "element",
            tagName: "div",
            properties: { className: ["callout-content"] },
            children: [],
          }
          theorem.children.push(content)
        }
        block.properties.className = [...classesOf(block), "scroll-proof"]
        if (!hasClass(theorem, "has-proof"))
          theorem.properties.className = [...classesOf(theorem), "has-proof"]
        // Keep Obsidian's wrappers so anchors and included content follow their blocks.
        const group = children.splice(theoremIndex + 1, i - theoremIndex) as ElementContent[]
        // Marked so that styles without scrolls («Вики») can put them back after the theorem.
        for (const part of group)
          if (isElement(part)) part.properties.className = [...classesOf(part), "nested-in-scroll"]
        content.children.push(...group)
        i = theoremIndex
        continue
      }

      const context = kind
        ? PROOF_CONTEXT_CALLOUTS.has(kind)
        : block.tagName === "p" || block.tagName === "figure" || hasClass(block, "math-block")
      if (!context) theorem = undefined
    }
  }
  visit(tree)
}
