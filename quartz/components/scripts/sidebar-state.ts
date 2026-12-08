let explorerOpen = false
// The page contents start open; after that, the last state is kept between pages.
let tocOpen = true

const explorerButton = ".explorer .desktop-explorer"
const tocButton = ".toc .toc-header"

document.addEventListener("prenav", () => {
  const explorer = document.querySelector<HTMLElement>(explorerButton)
  if (explorer?.getClientRects().length) {
    explorerOpen = explorer.getAttribute("aria-expanded") === "true"
  }
  const toc = document.querySelector(tocButton)
  if (toc) tocOpen = toc.getAttribute("aria-expanded") === "true"
})

document.addEventListener("nav", () => {
  const desktopToggle = document.querySelector<HTMLElement>(explorerButton)
  if (desktopToggle?.getClientRects().length) {
    const explorer = desktopToggle.closest(".explorer")
    explorer?.classList.toggle("collapsed", !explorerOpen)
    explorer?.querySelectorAll(".explorer-toggle").forEach((toggle) => {
      toggle.setAttribute("aria-expanded", String(explorerOpen))
    })
  }

  const toc = document.querySelector(tocButton)
  if (toc) {
    toc.setAttribute("aria-expanded", String(tocOpen))
    toc.classList.toggle("collapsed", !tocOpen)
    toc.nextElementSibling?.classList.toggle("collapsed", !tocOpen)
  }
})
