// Style switcher: a small wallpaper button next to the theme switch. It opens a window over the
// blurred page with the styles side by side, each with a picture of the same pieces (a page
// with a definition and a theorem, a card, the buttons). The choice is kept in this browser.
//
// A new style: add it to SKINS, add skins/<id>.scss, add <id> to the list in the head script
// (StudyBreadcrumbs.beforeDOMLoaded) and put its pictures into quartz/static/skins/.

type Skin = { id: string; name: string; about: string }

const SKINS: Skin[] = [
  {
    id: "wiki",
    name: "Вики",
    about: "Спокойная энциклопедия: системный шрифт, обычные рамки, карточка переворачивается.",
  },
  {
    id: "babylon",
    name: "Вавилонская школа",
    about: "Глиняные таблички, свитки теорем, папирус карточек и каменный человечек.",
  },
]

const SKIN_KEY = "hse-physics:skin"

function currentSkin(): string {
  return document.documentElement.dataset.skin ?? "wiki"
}

function setSkin(id: string) {
  document.documentElement.dataset.skin = id
  try {
    localStorage.setItem(SKIN_KEY, id)
  } catch {
    // Private mode: the style holds for this visit only.
  }
  document.dispatchEvent(new CustomEvent("skinchange", { detail: id }))
}

const ICON =
  '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9" r="1.6"/><path d="M3.5 17.5l5.2-5.2a1.5 1.5 0 0 1 2.1 0l2.7 2.7"/><path d="M12.5 14l2.2-2.2a1.5 1.5 0 0 1 2.1 0l3.7 3.7"/></svg>'

function skinRoot() {
  const slug = document.body.dataset.slug ?? ""
  const depth = slug.split("/").length - 1
  return depth > 0 ? "../".repeat(depth) : "./"
}

function skinEl<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text !== undefined) node.textContent = text
  return node
}

function openSwitcher(opener: HTMLElement) {
  const overlay = skinEl("div", "fc-overlay skin-overlay")
  const dialog = skinEl("div", "fc-dialog skin-dialog")
  dialog.setAttribute("role", "dialog")
  dialog.setAttribute("aria-modal", "true")
  dialog.setAttribute("aria-label", "Стиль сайта")
  overlay.append(dialog)

  const top = skinEl("div", "fc-top")
  top.append(skinEl("span", "fc-course", "Стиль сайта"))
  const x = skinEl("button", "fc-close", "×")
  x.type = "button"
  x.setAttribute("aria-label", "Закрыть")
  top.append(x)
  const note = skinEl(
    "p",
    "fc-muted skin-note",
    "Возможности одинаковые, меняется только оформление. Выбор запоминается в этом браузере.",
  )
  const options = skinEl("div", "skin-options")
  options.setAttribute("role", "radiogroup")
  options.setAttribute("aria-label", "Стиль")

  const cards: [Skin, HTMLButtonElement][] = []
  const sync = () => {
    const active = currentSkin()
    for (const [skin, card] of cards) {
      const on = skin.id === active
      card.setAttribute("aria-checked", String(on))
      card.classList.toggle("is-active", on)
      card.querySelector(".skin-state")!.textContent = on ? "Выбран" : "Выбрать"
    }
  }
  for (const skin of SKINS) {
    const card = skinEl("button", "skin-option")
    card.type = "button"
    card.setAttribute("role", "radio")
    const picture = skinEl("span", "skin-picture")
    for (const theme of ["light", "dark"]) {
      const img = skinEl("img", "skin-preview for-" + theme)
      img.src = `${skinRoot()}static/skins/${skin.id}-${theme}.webp`
      img.alt = `Пример стиля «${skin.name}»`
      img.decoding = "async"
      img.loading = "lazy"
      picture.append(img)
    }
    const head = skinEl("span", "skin-head")
    head.append(skinEl("span", "skin-name", skin.name), skinEl("span", "skin-state"))
    card.append(picture, head, skinEl("span", "skin-about", skin.about))
    card.addEventListener("click", () => {
      if (currentSkin() !== skin.id) setSkin(skin.id)
      sync()
    })
    cards.push([skin, card])
    options.append(card)
  }
  sync()
  dialog.append(top, note, options)

  const close = () => {
    document.removeEventListener("keydown", onKey)
    overlay.remove()
    document.body.classList.remove("fc-open")
    opener.focus()
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") close()
  }
  x.addEventListener("click", close)
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) close()
  })
  document.addEventListener("keydown", onKey)
  window.addCleanup?.(() => overlay.isConnected && close())
  document.body.append(overlay)
  document.body.classList.add("fc-open")
  cards.find(([skin]) => skin.id === currentSkin())?.[1].focus()
}

/** The button sits in the toolbar with search and the theme switch (the top bar on phones). */
function addSkinButton() {
  const toolbar = document.querySelector<HTMLElement>(
    "#quartz-body > .sidebar.left .flex-component",
  )
  if (!toolbar || toolbar.querySelector(".skin-switch")) return
  const wrap = skinEl("span", "skin-switch-wrap")
  const button = skinEl("button", "skin-switch")
  button.type = "button"
  button.title = "Стиль сайта"
  button.setAttribute("aria-label", "Стиль сайта")
  button.innerHTML = ICON
  button.addEventListener("click", () => openSwitcher(button))
  wrap.append(button)
  const theme = toolbar.querySelector(".darkmode")
  const slot = theme ? [...toolbar.children].find((child) => child.contains(theme)) : null
  if (slot) slot.after(wrap)
  else toolbar.append(wrap)
}

document.addEventListener("nav", addSkinButton)
