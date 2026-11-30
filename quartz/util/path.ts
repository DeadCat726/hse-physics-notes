// Re-export shared path utilities from @quartz-community/utils
export {
  isFilePath,
  isFullSlug,
  isSimpleSlug,
  isRelativeURL,
  isAbsoluteURL,
  getFullSlug,
  simplifySlug,
  joinSegments,
  endsWith,
  trimSuffix,
  stripSlashes,
  getFileExtension,
  isFolderPath,
  getAllSegmentPrefixes,
  pathToRoot,
  resolveRelative,
  splitAnchor,
  slugTag,
  transformInternalLink,
  linkPathDecodes,
  transformLink,
} from "@quartz-community/utils"

export type {
  FilePath,
  FullSlug,
  SimpleSlug,
  RelativeURL,
  TransformOptions,
} from "@quartz-community/utils"

// --- v5-specific exports below ---

// `configuration.slugs` (stripDiacritics) lives in @quartz-community/utils, on a global shared by
// every copy of the package, so core's slugs and plugins' slugs (tag pages, canvas, bases,
// alias-redirects …) agree. The config loader sets it in the main thread and in every worker.
import {
  getSlugOptions,
  stripDiacritics,
  joinSegments,
  pathToRoot,
  normalizeHastElement as normalizeQuartzHastElement,
} from "@quartz-community/utils"
import type { FullSlug } from "@quartz-community/utils"
import type { Element as HastElement } from "hast"
export {
  getSlugOptions,
  setSlugOptions,
  slugifyFilePath,
  stripDiacritics,
} from "@quartz-community/utils"
export type { SlugOptions } from "@quartz-community/utils"

/** `stripDiacritics` when `configuration.slugs.stripDiacritics` is on, else unchanged. */
export function applySlugOptions(s: string): string {
  return getSlugOptions().stripDiacritics ? stripDiacritics(s) : s
}

/** Rebase SVG objects and standalone HTML links in transcluded Markdown. */
export function normalizeHastElement(raw: HastElement, current: FullSlug, source: FullSlug) {
  const element = normalizeQuartzHastElement(raw, current, source)
  const sourceDirectory = source.split("/").slice(0, -1).join("/")
  const rebaseEmbeds = (node: HastElement) => {
    if (node.type !== "element") return
    const attribute =
      node.tagName === "object"
        ? "data"
        : node.tagName === "a" && node.properties.dataRouterIgnore !== undefined
          ? "href"
          : undefined
    if (attribute) {
      const value = node.properties[attribute]
      if (
        typeof value === "string" &&
        /^(?:\.{1,2})\//.test(value) &&
        (attribute === "data" || value.endsWith(".html"))
      ) {
        node.properties[attribute] = joinSegments(pathToRoot(current), sourceDirectory, value)
      }
    }
    for (const child of node.children ?? []) {
      if (child.type === "element") rebaseEmbeds(child)
    }
  }
  rebaseEmbeds(element)
  return element
}

export const QUARTZ = "quartz"

// from micromorph/src/utils.ts
// https://github.com/natemoo-re/micromorph/blob/main/src/utils.ts#L5
const _rebaseHtmlElement = (el: Element, attr: string, newBase: string | URL) => {
  const rebased = new URL(el.getAttribute(attr)!, newBase)
  el.setAttribute(attr, rebased.pathname + rebased.search + rebased.hash)
}
export function normalizeRelativeURLs(el: Element | Document, destination: string | URL) {
  el.querySelectorAll('[href=""], [href^="./"], [href^="../"]').forEach((item) => {
    _rebaseHtmlElement(item, "href", destination)
  })
  el.querySelectorAll('[src=""], [src^="./"], [src^="../"]').forEach((item) => {
    _rebaseHtmlElement(item, "src", destination)
  })
  el.querySelectorAll('object[data^="./"], object[data^="../"]').forEach((item) => {
    _rebaseHtmlElement(item, "data", destination)
  })
}
