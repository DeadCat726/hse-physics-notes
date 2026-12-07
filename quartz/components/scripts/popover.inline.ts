import { computePosition, flip, inline, shift } from "@floating-ui/dom"
import { normalizeRelativeURLs } from "../../util/path"
import { fetchCanonical } from "./util"

const p = new DOMParser()
const previewDelayMs = 1500
type Hover = { link: HTMLAnchorElement; clientX: number; clientY: number }
let activeHover: Hover | null = null
let hoverTimer: number | undefined

function mouseEnterHandler(
  this: HTMLAnchorElement,
  { clientX, clientY }: { clientX: number; clientY: number },
) {
  clearActivePopover()
  if (this.dataset.noPopover === "true") return

  const hover = (activeHover = { link: this, clientX, clientY })
  hoverTimer = window.setTimeout(() => {
    hoverTimer = undefined
    void loadPopover(hover)
  }, previewDelayMs)
}

async function loadPopover(hover: Hover) {
  const { link, clientX, clientY } = hover
  async function setPosition(popoverElement: HTMLElement) {
    const { x, y } = await computePosition(link, popoverElement, {
      strategy: "fixed",
      middleware: [inline({ x: clientX, y: clientY }), shift(), flip()],
    })
    if (activeHover !== hover) return
    Object.assign(popoverElement.style, {
      transform: `translate(${x.toFixed()}px, ${y.toFixed()}px)`,
    })
  }

  function showPopover(popoverElement: HTMLElement) {
    if (activeHover !== hover) return
    popoverElement.classList.add("active-popover")
    void setPosition(popoverElement)

    if (hash !== "") {
      const inner = popoverElement.querySelector(".popover-inner") as HTMLElement | null
      if (inner) {
        // ids are not CSS identifiers: block ids start with `^`, headings may start with a digit
        const targetAnchor = `#${CSS.escape(`popover-internal-${hash.slice(1)}`)}`
        const heading = inner.querySelector(targetAnchor) as HTMLElement | null
        if (heading) {
          // leave ~12px of buffer when scrolling to a heading
          inner.scroll({ top: heading.offsetTop - 12, behavior: "instant" })
        }
      }
    }
  }

  const targetUrl = new URL(link.href)
  const hash = decodeURIComponent(targetUrl.hash)
  targetUrl.hash = ""
  targetUrl.search = ""
  const popoverId = `popover-${link.pathname}`
  const prevPopoverElement = document.getElementById(popoverId)

  // dont refetch if there's already a popover
  if (prevPopoverElement) {
    showPopover(prevPopoverElement)
    return
  }

  // A page fetched ahead (prefetch.inline.ts) is used as is, instead of fetching it again.
  const prefetched = await window.quartzPrefetch?.load(targetUrl)
  const response = prefetched
    ? undefined
    : await fetchCanonical(targetUrl).catch((err) => {
        console.error(err)
      })

  if (!prefetched && !response) return
  const rawContentType = prefetched?.contentType ?? response?.headers.get("Content-Type")
  if (!rawContentType) return
  const [contentType] = rawContentType.split(";")
  const [contentTypeCategory, typeInfo] = contentType.split("/")

  const popoverElement = document.createElement("div")
  popoverElement.id = popoverId
  // `hover-popover` / `markdown-embed` mirror Obsidian's popover markup so Obsidian themes apply.
  popoverElement.classList.add("popover", "hover-popover")
  const popoverInner = document.createElement("div")
  popoverInner.classList.add("popover-inner", "markdown-embed")
  popoverInner.dataset.contentType = contentType ?? undefined
  popoverElement.appendChild(popoverInner)

  switch (contentTypeCategory) {
    case "image":
      const img = document.createElement("img")
      img.src = targetUrl.toString()
      img.alt = targetUrl.pathname

      popoverInner.appendChild(img)
      break
    case "application":
      switch (typeInfo) {
        case "pdf":
          const pdf = document.createElement("iframe")
          pdf.src = targetUrl.toString()
          popoverInner.appendChild(pdf)
          break
        default:
          break
      }
      break
    default:
      const contents = prefetched ? (prefetched.text ?? "") : await response!.text()
      const html = p.parseFromString(contents, "text/html")
      normalizeRelativeURLs(html, targetUrl)
      // prepend all IDs inside popovers to prevent duplicates
      html.querySelectorAll("[id]").forEach((el) => {
        const targetID = `popover-internal-${el.id}`
        el.id = targetID
      })
      const elts = [...html.getElementsByClassName("popover-hint")]
      if (elts.length === 0) return

      elts.forEach((elt) => popoverInner.appendChild(elt))
  }

  if (activeHover !== hover || document.getElementById(popoverId)) return

  document.body.appendChild(popoverElement)
  showPopover(popoverElement)
}

function clearActivePopover() {
  window.clearTimeout(hoverTimer)
  hoverTimer = undefined
  activeHover = null
  const allPopoverElements = document.querySelectorAll(".popover.active-popover")
  allPopoverElements.forEach((popoverElement) => popoverElement.classList.remove("active-popover"))
}

function setupPopovers() {
  const links = [...document.querySelectorAll("a.internal")] as HTMLAnchorElement[]
  for (const link of links) {
    link.addEventListener("mouseenter", mouseEnterHandler)
    link.addEventListener("mouseleave", clearActivePopover)
    window.addCleanup(() => {
      link.removeEventListener("mouseenter", mouseEnterHandler)
      link.removeEventListener("mouseleave", clearActivePopover)
    })
  }
}

document.addEventListener("nav", setupPopovers)
document.addEventListener("render", setupPopovers)
document.addEventListener("prenav", clearActivePopover)
window.addEventListener("pagehide", clearActivePopover)
window.addEventListener("pageshow", (event) => {
  if (!event.persisted) return
  document.querySelectorAll(".popover").forEach((popover) => popover.remove())
})
