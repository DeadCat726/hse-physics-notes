// Study tools: self-check mode for statements and definition flashcards with progress.

type Card = { id: string; front: string; back: string; anchor?: string }
type DeckPage = { slug: string; title: string; paragraph?: string; cards: Card[] }
type Deck = { course: string; title: string; pages: DeckPage[] }
type Entry = { box: number; seen: number; last: number }
type Progress = Record<string, Entry>
type Status = "new" | "learning" | "known"
type Scope = { label: string; cards: (Card & { page: DeckPage })[] }

const SELF_CHECK_KEY = "hse-physics:self-check"
const pickKey = (course: string) => "hse-physics:cards-pick:" + course
const progressKey = (course: string) => "hse-physics:cards:" + course
const memory = new Map<string, string>()
const decks = new Map<string, Promise<Deck | null>>()

function load(key: string) {
  if (memory.has(key)) return memory.get(key) ?? null
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function save(key: string, value: string | null) {
  if (value === null) memory.delete(key)
  else memory.set(key, value)
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    // Storage can be unavailable (private mode): keep the value for this visit.
  }
}

function readProgress(course: string): Progress {
  try {
    return JSON.parse(load(progressKey(course)) ?? "{}") as Progress
  } catch {
    return {}
  }
}

const statusOf = (entry?: Entry): Status => (!entry ? "new" : entry.box >= 2 ? "known" : "learning")

/** Path from the current page to the site root, e.g. `../../../`. */
function rootPath() {
  const slug = document.body.dataset.slug ?? ""
  const depth = slug.split("/").length - 1
  return depth > 0 ? "../".repeat(depth) : "./"
}

function fetchDeck(course: string) {
  let deck = decks.get(course)
  if (!deck) {
    deck = fetch(rootPath() + "flashcards/" + course + ".json")
      .then((r) => (r.ok ? (r.json() as Promise<Deck>) : null))
      .catch(() => null)
    decks.set(course, deck)
  }
  return deck
}

const withRoot = (html: string) => html.replaceAll("__ROOT__/", rootPath())

function counts(cards: Card[], progress: Progress) {
  const result = { new: 0, learning: 0, known: 0 }
  for (const card of cards) result[statusOf(progress[card.id])]++
  return result
}

function progressBar(c: { new: number; learning: number; known: number }) {
  const total = c.new + c.learning + c.known || 1
  const bar = document.createElement("span")
  bar.className = "fc-bar"
  for (const status of ["known", "learning", "new"] as const) {
    const part = document.createElement("span")
    part.className = "fc-bar-" + status
    part.style.width = (100 * c[status]) / total + "%"
    bar.append(part)
  }
  return bar
}

// ---------- self-check ----------

function setFolded(callout: HTMLElement, folded: boolean) {
  callout.classList.toggle("is-collapsed", folded)
  callout.querySelector(".callout-fold")?.classList.toggle("is-collapsed", folded)
  const content = callout.querySelector<HTMLElement>(":scope > .callout-content")
  if (content) content.style.gridTemplateRows = folded ? "0fr" : "1fr"
}

function applySelfCheck(on: boolean) {
  // Only statements (theorems, lemmas, properties) fold; definitions stay open. A callout the
  // vault did not make foldable has no click handler, so it is left alone too.
  const statements = document.querySelectorAll<HTMLElement>(
    'article .callout.is-statement.is-collapsible[data-callout="theorem"]',
  )
  for (const callout of statements) setFolded(callout, on)
  for (const button of document.querySelectorAll<HTMLButtonElement>(".study-tools-check"))
    button.setAttribute("aria-pressed", String(on))
  document.body.classList.toggle("self-check", on)
}

// ---------- flashcards ----------

function buildScopes(deck: Deck, pageSlug: string, progress: Progress) {
  const all = deck.pages.flatMap((page) => page.cards.map((card) => ({ ...card, page })))
  const scopes: Scope[] = []
  const own = all.filter((card) => card.page.slug === pageSlug)
  if (own.length) scopes.push({ label: "Этот параграф", cards: own })
  scopes.push({ label: "Весь курс", cards: all })
  const hard = all.filter((card) => statusOf(progress[card.id]) === "learning")
  if (hard.length) scopes.push({ label: "Только «повторить»", cards: hard })
  return scopes
}

function shuffle<T>(items: T[]) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text !== undefined) node.textContent = text
  return node
}

function openTrainer(course: string, pageSlug: string, startWith: "page" | "course") {
  const overlay = el("div", "fc-overlay")
  const dialog = el("div", "fc-dialog")
  dialog.setAttribute("role", "dialog")
  dialog.setAttribute("aria-modal", "true")
  dialog.setAttribute("aria-label", "Карточки")
  overlay.append(dialog)
  document.body.append(overlay)
  document.body.classList.add("fc-open")

  let onKey: ((e: KeyboardEvent) => void) | null = null
  const close = () => {
    if (onKey) document.removeEventListener("keydown", onKey)
    overlay.remove()
    document.body.classList.remove("fc-open")
    refreshToolbars()
  }
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) close()
  })
  const setKeys = (handler: ((e: KeyboardEvent) => void) | null) => {
    if (onKey) document.removeEventListener("keydown", onKey)
    onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close()
      handler?.(e)
    }
    document.addEventListener("keydown", onKey)
  }
  const header = (title: string) => {
    const top = el("div", "fc-top")
    top.append(el("span", "fc-course", title))
    const x = el("button", "fc-close", "×")
    x.type = "button"
    x.setAttribute("aria-label", "Закрыть")
    x.addEventListener("click", close)
    top.append(x)
    return top
  }

  dialog.replaceChildren(header("Карточки"), el("p", "fc-muted", "Загружаю колоду…"))
  setKeys(null)

  fetchDeck(course).then((deck) => {
    if (!deck) {
      dialog.replaceChildren(header("Карточки"), el("p", "fc-muted", "Колода не загрузилась."))
      return
    }

    const menu = () => {
      const progress = readProgress(course)
      const scopes = buildScopes(deck, pageSlug, progress)
      const all = scopes.find((s) => s.label === "Весь курс")!.cards
      const c = counts(all, progress)
      const box = el("div", "fc-menu")
      const summary = el("p", "fc-summary")
      summary.append(
        el("strong", undefined, `${c.known} знаю`),
        document.createTextNode(` · ${c.learning} повторить · ${c.new} новых`),
      )
      box.append(progressBar(c), summary)

      const start = el("div", "fc-scopes")
      for (const scope of scopes) {
        const b = el("button", "fc-primary", `${scope.label} · ${scope.cards.length}`)
        b.type = "button"
        b.addEventListener("click", () => session(scope))
        start.append(b)
      }
      box.append(start)

      // Paragraph picker: tick the paragraphs to drill, remembered per course.
      let picked: Set<string>
      try {
        const saved = JSON.parse(load(pickKey(course)) ?? "null") as string[] | null
        picked = new Set(saved ?? deck.pages.map((p) => p.slug))
      } catch {
        picked = new Set(deck.pages.map((p) => p.slug))
      }
      const pickedCards = () =>
        deck.pages
          .filter((p) => picked.has(p.slug))
          .flatMap((page) => page.cards.map((card) => ({ ...card, page })))
      const runPicked = el("button", "fc-primary")
      runPicked.type = "button"
      const syncPicked = () => {
        const n = pickedCards().length
        runPicked.textContent = `По выбранным параграфам · ${n}`
        runPicked.disabled = n === 0
        save(pickKey(course), JSON.stringify([...picked]))
      }
      runPicked.addEventListener("click", () =>
        session({ label: "Выбранные параграфы", cards: pickedCards() }),
      )

      const list = el("ol", "fc-pages")
      const boxes: HTMLInputElement[] = []
      for (const page of deck.pages) {
        const item = el("li")
        const label = el("label", "fc-pick")
        const tick = el("input")
        tick.type = "checkbox"
        tick.checked = picked.has(page.slug)
        tick.addEventListener("change", () => {
          if (tick.checked) picked.add(page.slug)
          else picked.delete(page.slug)
          syncPicked()
        })
        boxes.push(tick)
        label.append(tick, el("span", undefined, page.title))
        const pc = counts(page.cards, progress)
        item.append(
          label,
          progressBar(pc),
          el("span", "fc-muted", `${pc.known}/${page.cards.length}`),
        )
        list.append(item)
      }
      const toggleAll = el("button", "fc-link", "Выбрать все / снять все")
      toggleAll.type = "button"
      toggleAll.addEventListener("click", () => {
        const on = picked.size < deck.pages.length
        picked = new Set(on ? deck.pages.map((p) => p.slug) : [])
        for (const tick of boxes) tick.checked = on
        syncPicked()
      })
      syncPicked()
      const listHead = el("div", "fc-pages-head")
      listHead.append(el("h3", "fc-heading", "По параграфам"), toggleAll)
      box.append(listHead, list, runPicked)

      const reset = el("button", "fc-reset", "Сбросить прогресс")
      reset.type = "button"
      reset.addEventListener("click", () => {
        if (!reset.dataset.armed) {
          reset.dataset.armed = "1"
          reset.textContent = "Точно сбросить? Нажми ещё раз"
          return
        }
        save(progressKey(course), null)
        menu()
      })
      box.append(reset)
      dialog.replaceChildren(header(`Карточки · ${deck.title}`), box)
      setKeys(null)
    }

    const session = (scope: Scope) => {
      const progress = readProgress(course)
      const order = (s: Status) => (s === "known" ? 1 : 0)
      const queue = shuffle(scope.cards).sort(
        (a, b) => order(statusOf(progress[a.id])) - order(statusOf(progress[b.id])),
      )
      const total = queue.length
      let done = 0
      let remembered = 0
      const again = new Set<string>()

      const show = () => {
        const card = queue.shift()
        if (!card) return finish()
        const view = el("div", "fc-card")
        const meta = el("div", "fc-meta")
        meta.append(el("span", undefined, card.page.title))
        meta.append(el("span", "fc-muted", `${done + 1} / ${total}`))
        const front = el("div", "fc-front")
        front.innerHTML = withRoot(card.front)
        // A small papyrus: the front is the rolled-up scroll, the definition unrolls below it.
        const papyrus = el("div", "fc-papyrus")
        const unroll = el("div", "fc-unroll")
        const back = el("div", "fc-back")
        back.innerHTML = withRoot(card.back)
        unroll.setAttribute("aria-hidden", "true")
        let open = false
        const link = el("a", "fc-source", "Открыть в конспекте ↗")
        link.href =
          rootPath() + card.page.slug + (card.anchor ? "#" + encodeURIComponent(card.anchor) : "")
        link.addEventListener("click", close)
        back.append(link)

        const actions = el("div", "fc-actions")
        const flip = el("button", "fc-flip", "Показать определение")
        flip.type = "button"
        const no = el("button", "fc-no", "Не помню")
        const yes = el("button", "fc-yes", "Помню")
        no.type = yes.type = "button"
        no.hidden = yes.hidden = true
        actions.append(flip, no, yes)

        const reveal = () => {
          open = true
          papyrus.classList.add("is-open")
          unroll.removeAttribute("aria-hidden")
          flip.hidden = true
          no.hidden = yes.hidden = false
          yes.focus()
        }
        const answer = (ok: boolean) => {
          const store = readProgress(course)
          const entry = store[card.id] ?? { box: 0, seen: 0, last: 0 }
          entry.box = ok ? Math.min(entry.box + 1, 3) : 0
          entry.seen++
          entry.last = Date.now()
          store[card.id] = entry
          save(progressKey(course), JSON.stringify(store))
          if (ok) {
            done++
            if (!again.has(card.id)) remembered++
          } else {
            again.add(card.id)
            queue.splice(Math.min(3, queue.length), 0, card)
          }
          show()
        }
        flip.addEventListener("click", reveal)
        no.addEventListener("click", () => answer(false))
        yes.addEventListener("click", () => answer(true))
        setKeys((e) => {
          if (e.key === " " || e.key === "Enter") {
            if (open) return
            e.preventDefault()
            reveal()
          } else if (open && e.key === "1") answer(false)
          else if (open && e.key === "2") answer(true)
        })

        unroll.append(back)
        papyrus.append(front, unroll)
        view.append(meta, papyrus, actions)
        dialog.replaceChildren(header(`Карточки · ${scope.label}`), view)
        flip.focus()
      }

      const finish = () => {
        const box = el("div", "fc-menu")
        box.append(
          el("p", "fc-summary", `Готово: с первого раза ${remembered} из ${total}.`),
          el("p", "fc-muted", again.size ? `На повтор ушло ${again.size}.` : "Без ошибок."),
        )
        const back = el("button", "fc-primary", "К списку колод")
        back.type = "button"
        back.addEventListener("click", menu)
        box.append(back)
        dialog.replaceChildren(header(`Карточки · ${scope.label}`), box)
        setKeys(null)
        back.focus()
      }
      show()
    }

    if (startWith === "page") {
      const scopes = buildScopes(deck, pageSlug, readProgress(course))
      session(scopes[0])
    } else menu()
  })
}

// ---------- toolbar ----------

function refreshToolbars() {
  for (const bar of document.querySelectorAll<HTMLElement>(".study-tools")) {
    const course = bar.dataset.course
    const out = bar.querySelector<HTMLElement>(".study-tools-progress")
    if (!course || !out) continue
    fetchDeck(course).then((deck) => {
      if (!deck) return
      const progress = readProgress(course)
      const all = deck.pages.flatMap((p) => p.cards)
      const c = counts(all, progress)
      out.replaceChildren(progressBar(c), document.createTextNode(` ${c.known} из ${all.length}`))
      out.title = `Знаю ${c.known} · повторить ${c.learning} · новых ${c.new}`
    })
  }
}

const DESKTOP = "(min-width: 1200px)"
const MOBILE = "(max-width: 800px)"
const CARDS_ICON =
  '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="13" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/></svg>'

/** Breadcrumbs become the sticky top line of the page column. */
function pinBreadcrumbs() {
  const crumbs = document.querySelector<HTMLElement>(".study-breadcrumbs")
  const center = document.querySelector<HTMLElement>("#quartz-body > .center")
  if (crumbs && center && crumbs.parentElement !== center) center.prepend(crumbs)
}

/** On phones the top bar is sticky; the breadcrumbs stick right under it. */
function measureTopBar() {
  const bar = document.querySelector<HTMLElement>("#quartz-body > .sidebar.left")
  const height = bar && window.matchMedia(MOBILE).matches ? bar.offsetHeight : 0
  document.documentElement.style.setProperty("--top-bar-h", height + "px")
}

/** A cards button in the top bar / left toolbar, next to search and the theme switch. */
function addRailButton(course: string, page: string) {
  const toolbar = document.querySelector<HTMLElement>(
    "#quartz-body > .sidebar.left .flex-component",
  )
  if (!toolbar || toolbar.querySelector(".study-rail-cards")) return
  const button = document.createElement("button")
  button.type = "button"
  button.className = "study-rail-cards"
  button.setAttribute("aria-label", "Карточки")
  button.title = "Карточки"
  button.innerHTML = CARDS_ICON
  button.addEventListener("click", () => openTrainer(course, page, "course"))
  toolbar.append(button)
}

/** Desktop: the toolbar lives in the right column as a study panel; elsewhere under the H1. */
function placeToolbar(bar: HTMLElement) {
  const right = document.querySelector<HTMLElement>("#quartz-body > .sidebar.right")
  if (window.matchMedia(DESKTOP).matches && right) {
    let panel = right.querySelector<HTMLElement>(":scope > .study-panel")
    if (!panel) {
      panel = document.createElement("section")
      panel.className = "study-panel"
      const title = document.createElement("h3")
      title.textContent = "Занятие"
      panel.append(title)
      right.prepend(panel)
    }
    if (bar.parentElement !== panel) panel.append(bar)
    return
  }
  const heading = document.querySelector("article .note-heading")
  const anchor = heading?.closest(".el-h1") ?? heading
  if (anchor && bar.previousElementSibling !== anchor) anchor.after(bar)
}

function setupStudyTools() {
  pinBreadcrumbs()
  for (const bar of document.querySelectorAll<HTMLElement>(".study-tools")) {
    placeToolbar(bar)
    const course = bar.dataset.course
    const page = bar.dataset.page ?? ""
    if (course) addRailButton(course, page)
    for (const button of bar.querySelectorAll<HTMLButtonElement>(".study-tools-deck")) {
      const open = () =>
        course && openTrainer(course, page, button.dataset.scope === "page" ? "page" : "course")
      button.addEventListener("click", open)
      window.addCleanup?.(() => button.removeEventListener("click", open))
    }
    const check = bar.querySelector<HTMLButtonElement>(".study-tools-check")
    if (check) {
      const toggle = () => {
        const on = load(SELF_CHECK_KEY) !== "1"
        save(SELF_CHECK_KEY, on ? "1" : null)
        applySelfCheck(on)
      }
      check.addEventListener("click", toggle)
      window.addCleanup?.(() => check.removeEventListener("click", toggle))
    }
  }
  // Course pages: one deck per discipline, with its progress.
  for (const deck of document.querySelectorAll<HTMLButtonElement>(".course-deck[data-course]")) {
    const course = deck.dataset.course!
    const open = () => openTrainer(course, "", "course")
    deck.addEventListener("click", open)
    window.addCleanup?.(() => deck.removeEventListener("click", open))
    const out = deck.querySelector<HTMLElement>(".course-deck-progress")
    fetchDeck(course).then((data) => {
      if (!data || !out) return
      const all = data.pages.flatMap((p) => p.cards)
      const c = counts(all, readProgress(course))
      out.replaceChildren(progressBar(c), document.createTextNode(` ${c.known} из ${all.length}`))
    })
  }
  applySelfCheck(load(SELF_CHECK_KEY) === "1")
  refreshToolbars()
  measureTopBar()
}

document.addEventListener("nav", setupStudyTools)
window.addEventListener("resize", measureTopBar)
