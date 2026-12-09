// Study tools: self-check mode for statements and definition flashcards with progress.

type Card = { id: string; front: string; back: string; anchor?: string }
type DeckPage = { slug: string; title: string; paragraph?: string; cards: Card[] }
type Deck = { course: string; title: string; kind?: "definition" | "theorem"; pages: DeckPage[] }
/** Paragraphs and single cards switched off in the picker; everything else is picked. */
type CardPick = { offPages: Set<string>; offCards: Set<string> }
type Entry = { box: number; seen: number; last: number }
type Progress = Record<string, Entry>
type Status = "new" | "learning" | "known"
type Scope = { label: string; cards: (Card & { page: DeckPage })[] }

const SELF_CHECK_KEY = "hse-physics:self-check"
const pickKey = (course: string) => "hse-physics:cards-pick:" + course
const progressKey = (course: string) => "hse-physics:cards:" + course
/** The order of a round: «shuffle» (default) or «order» (paragraph by paragraph). */
const ORDER_KEY = "hse-physics:cards-order"
const SHUFFLE_ICON =
  '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="M15 15l6 6"/><path d="M4 4l5 5"/></svg>'
const ORDER_ICON =
  '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h11"/><path d="M4 12h11"/><path d="M4 18h7"/><path d="M19 8v12"/><path d="m16 17 3 3 3-3"/></svg>'

/** An unfinished round of a deck: the cards still to go, so it can go on later. */
const roundKey = (course: string) => "hse-physics:cards-round:" + course
type Round = {
  label: string
  queue: string[]
  total: number
  done: number
  remembered: number
  again: string[]
  /** Cards already answered in this round (the counter shows the next one). */
  shown?: number
}

function readRound(course: string): Round | null {
  try {
    const round = JSON.parse(load(roundKey(course)) ?? "null") as Round | null
    return round && Array.isArray(round.queue) && round.queue.length ? round : null
  } catch {
    return null
  }
}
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

// «Помню» once makes a card known (green); «Не помню» puts it back to «повторить» (orange).
const statusOf = (entry?: Entry): Status => (!entry ? "new" : entry.box >= 1 ? "known" : "learning")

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

/** A formula wider than the card shrinks to fit (down to 70%) instead of being cut off. */
function fitFormulas(root: HTMLElement) {
  for (const display of root.querySelectorAll<HTMLElement>(".katex-display")) {
    display.style.fontSize = ""
    const room = display.clientWidth
    const need = display.scrollWidth
    if (room > 0 && need > room + 1)
      display.style.fontSize = Math.max(0.7, (room - 4) / need) * 100 + "%"
  }
}

/** Only the paragraphs of one year (курс-N), when the button names them in `data-pages`. */
function narrow(deck: Deck | null, only?: string[]): Deck | null {
  if (!deck || !only) return deck
  const keep = new Set(only)
  return { ...deck, pages: deck.pages.filter((p) => keep.has(p.slug)) }
}

function pagesOf(node: HTMLElement | null | undefined): string[] | undefined {
  const raw = node?.dataset.pages
  if (!raw) return undefined
  try {
    return JSON.parse(raw) as string[]
  } catch {
    return undefined
  }
}

/** The other deck of the same discipline: definitions ↔ theorem statements. */
const siblingDeck = (course: string) =>
  course.endsWith("-theorems") ? course.slice(0, -"-theorems".length) : course + "-theorems"

function readPick(course: string, deck: Deck): CardPick {
  const pick: CardPick = { offPages: new Set(), offCards: new Set() }
  try {
    const saved = JSON.parse(load(pickKey(course)) ?? "null") as
      string[] | { offPages?: string[]; offCards?: string[] } | null
    if (Array.isArray(saved)) {
      // Older format: the list of picked paragraphs.
      const on = new Set(saved)
      for (const page of deck.pages) if (!on.has(page.slug)) pick.offPages.add(page.slug)
    } else if (saved) {
      for (const slug of saved.offPages ?? []) pick.offPages.add(slug)
      for (const id of saved.offCards ?? []) pick.offCards.add(id)
    }
  } catch {
    // A broken saved value: start with everything picked.
  }
  return pick
}

function savePick(course: string, pick: CardPick) {
  save(
    pickKey(course),
    JSON.stringify({ offPages: [...pick.offPages], offCards: [...pick.offCards] }),
  )
}

const isPicked = (pick: CardPick, page: DeckPage, card: Card) =>
  !pick.offPages.has(page.slug) && !pick.offCards.has(card.id)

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

function openTrainer(
  firstCourse: string,
  pageSlug: string,
  startWith: "page" | "course" | "choose",
  only?: string[],
) {
  const loadDeck = (key: string) => fetchDeck(key).then((deck) => narrow(deck, only))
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

  /** «Определения | Формулировки» when the discipline has both decks. */
  const modeTabs = (course: string) => {
    const tabs = el("div", "fc-modes")
    tabs.setAttribute("role", "tablist")
    tabs.hidden = true
    const isTheorems = course.endsWith("-theorems")
    const other = siblingDeck(course)
    loadDeck(other).then((deck) => {
      if (!deck?.pages.length) return
      for (const [label, key, active] of [
        ["Определения", isTheorems ? other : course, !isTheorems],
        ["Формулировки теорем", isTheorems ? course : other, isTheorems],
      ] as const) {
        const tab = el("button", "fc-mode", label)
        tab.type = "button"
        tab.setAttribute("role", "tab")
        tab.setAttribute("aria-selected", String(active))
        if (!active) tab.addEventListener("click", () => run(key, "course"))
        tabs.append(tab)
      }
      tabs.hidden = false
    })
    return tabs
  }

  const run = (course: string, startWith: "page" | "course") => {
    dialog.replaceChildren(header("Карточки"), el("p", "fc-muted", "Загружаю колоду…"))
    setKeys(null)

    loadDeck(course).then((deck) => {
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
        box.append(modeTabs(course), progressBar(c), summary)

        const start = el("div", "fc-scopes")
        for (const scope of scopes) {
          const b = el("button", "fc-primary", `${scope.label} · ${scope.cards.length}`)
          b.type = "button"
          b.addEventListener("click", () => session(scope))
          start.append(b)
        }
        box.append(start)

        // Picker: paragraphs, and inside a paragraph (arrow) single cards. Everything is picked
        // until switched off; the choice is remembered per deck.
        const pick = readPick(course, deck)
        const pickedCards = () =>
          deck.pages.flatMap((page) =>
            page.cards
              .filter((card) => isPicked(pick, page, card))
              .map((card) => ({ ...card, page })),
          )
        const runPicked = el("button", "fc-primary")
        runPicked.type = "button"
        const syncs: (() => void)[] = []
        const syncPicked = () => {
          for (const sync of syncs) sync()
          const n = pickedCards().length
          runPicked.textContent = `По выбранным · ${n}`
          runPicked.disabled = n === 0
          savePick(course, pick)
        }
        runPicked.addEventListener("click", () =>
          session({ label: "Выбранное", cards: pickedCards() }),
        )

        const list = el("ol", "fc-pages")
        for (const page of deck.pages) {
          const item = el("li")
          const row = el("div", "fc-page-row")
          const label = el("label", "fc-pick")
          const tick = el("input")
          tick.type = "checkbox"
          const pickedHere = () => page.cards.filter((card) => isPicked(pick, page, card)).length
          tick.addEventListener("change", () => {
            if (pickedHere() > 0) pick.offPages.add(page.slug)
            else {
              pick.offPages.delete(page.slug)
              for (const card of page.cards) pick.offCards.delete(card.id)
            }
            syncPicked()
          })
          label.append(tick, el("span", undefined, page.title))
          const pc = counts(page.cards, progress)
          const expand = el("button", "fc-expand")
          expand.type = "button"
          expand.setAttribute("aria-expanded", "false")
          expand.setAttribute("aria-label", "Выбрать отдельные карточки")
          expand.title = "Выбрать отдельные карточки"
          const count = el("span", "fc-muted")
          row.append(expand, label, progressBar(pc), count)

          // Single cards of the paragraph, built on first open.
          const cardList = el("ul", "fc-cards")
          cardList.hidden = true
          const cardTicks: [HTMLInputElement, Card][] = []
          expand.addEventListener("click", () => {
            const open = cardList.hidden === true
            if (open && !cardList.childElementCount) {
              for (const card of page.cards) {
                const li = el("li")
                const cardLabel = el("label", "fc-pick fc-pick-card")
                const cardTick = el("input")
                cardTick.type = "checkbox"
                const name = el("span")
                name.innerHTML = withRoot(card.front)
                cardTick.addEventListener("change", () => {
                  if (pick.offPages.has(page.slug)) {
                    // The paragraph was off: keep only this card.
                    pick.offPages.delete(page.slug)
                    for (const other of page.cards) if (other !== card) pick.offCards.add(other.id)
                    pick.offCards.delete(card.id)
                  } else if (cardTick.checked) pick.offCards.delete(card.id)
                  else pick.offCards.add(card.id)
                  if (pickedHere() === 0) {
                    pick.offPages.add(page.slug)
                    for (const other of page.cards) pick.offCards.delete(other.id)
                  }
                  syncPicked()
                })
                cardLabel.append(cardTick, name)
                li.append(cardLabel)
                cardList.append(li)
                cardTicks.push([cardTick, card])
              }
              syncPicked()
            }
            cardList.hidden = !open
            expand.setAttribute("aria-expanded", String(open))
            item.classList.toggle("is-expanded", open)
          })
          syncs.push(() => {
            const n = pickedHere()
            tick.checked = n > 0
            tick.indeterminate = n > 0 && n < page.cards.length
            // Whole paragraph picked or left out: its progress; part of it: how many cards are picked.
            count.textContent =
              n === 0 || n === page.cards.length
                ? `${pc.known}/${page.cards.length}`
                : `${n} из ${page.cards.length}`
            for (const [cardTick, card] of cardTicks) cardTick.checked = isPicked(pick, page, card)
          })
          item.append(row, cardList)
          list.append(item)
        }
        // Two plain buttons: tick everything, or clear everything and tick only what is needed.
        const setAll = (on: boolean) => {
          pick.offCards.clear()
          pick.offPages = new Set(on ? [] : deck.pages.map((p) => p.slug))
          syncPicked()
        }
        const allOn = el("button", "fc-pick-all", "Выбрать все")
        const allOff = el("button", "fc-pick-all", "Снять все")
        allOn.type = allOff.type = "button"
        allOn.addEventListener("click", () => setAll(true))
        allOff.addEventListener("click", () => setAll(false))
        const allButtons = el("div", "fc-pick-alls")
        allButtons.append(allOn, allOff)
        syncPicked()
        const listHead = el("div", "fc-pages-head")
        listHead.append(el("h3", "fc-heading", "По параграфам"), allButtons)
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

      const session = (scope: Scope, resume?: Round) => {
        const progress = readProgress(course)
        const order = (s: Status) => (s === "known" ? 1 : 0)
        let queue: typeof scope.cards
        let total: number
        let done = 0
        let remembered = 0
        let again = new Set<string>()
        // Paragraph order of the deck, for «по порядку».
        const place = new Map(
          deck.pages.flatMap((page) => page.cards).map((card, i) => [card.id, i] as const),
        )
        const shuffled = () => load(ORDER_KEY) !== "order"
        function arrange(cards: typeof scope.cards) {
          if (!shuffled()) return [...cards].sort((a, b) => place.get(a.id)! - place.get(b.id)!)
          return shuffle(cards).sort(
            (a, b) => order(statusOf(progress[a.id])) - order(statusOf(progress[b.id])),
          )
        }
        // The counter: which card of the round this is. A forgotten card adds one more step.
        let shown = resume?.shown ?? 0
        // Answers of this visit, newest last: «Назад» undoes them one by one.
        type Step = {
          card: (typeof scope.cards)[number]
          entry?: Entry
          queue: typeof scope.cards
          done: number
          remembered: number
          again: Set<string>
        }
        const history: Step[] = []
        if (resume) {
          const byId = new Map(scope.cards.map((card) => [card.id, card]))
          queue = resume.queue.flatMap((id) => byId.get(id) ?? [])
          total = resume.total
          done = resume.done
          remembered = resume.remembered
          again = new Set(resume.again)
        } else {
          queue = arrange(scope.cards)
          total = queue.length
        }

        const show = (given?: (typeof scope.cards)[number]) => {
          const card = given ?? queue.shift()
          if (!card) return finish()
          // Kept after every card: closing the window or following a link loses nothing.
          save(
            roundKey(course),
            JSON.stringify({
              label: scope.label,
              queue: [card.id, ...queue.map((c) => c.id)],
              total,
              done,
              remembered,
              again: [...again],
              shown,
            } satisfies Round),
          )
          const view = el("div", "fc-card")
          const meta = el("div", "fc-meta")
          meta.append(el("span", undefined, card.page.title))
          // The first pass counts up to the round's size; forgotten cards come after it.
          meta.append(
            el(
              "span",
              "fc-muted fc-count",
              shown < total ? `${shown + 1} / ${total}` : `повтор · осталось ${queue.length + 1}`,
            ),
          )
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
          // Shuffle or paragraph order, like in a music player; the cards still to come follow it.
          const orderButton = el("button", "fc-order")
          orderButton.type = "button"
          const syncOrder = () => {
            const on = shuffled()
            orderButton.innerHTML = on ? SHUFFLE_ICON : ORDER_ICON
            orderButton.title = on
              ? "Вперемешку (нажми — по порядку)"
              : "По порядку (нажми — вперемешку)"
            orderButton.setAttribute(
              "aria-label",
              on ? "Порядок: вперемешку" : "Порядок: по параграфам",
            )
            orderButton.setAttribute("aria-pressed", String(on))
          }
          syncOrder()
          orderButton.addEventListener("click", () => {
            save(ORDER_KEY, shuffled() ? "order" : null)
            syncOrder()
            // Re-order only the first pass still ahead; forgotten cards stay at the end.
            const ahead = Math.max(0, total - shown - 1)
            queue = [...arrange(queue.slice(0, ahead)), ...queue.slice(ahead)]
            save(
              roundKey(course),
              JSON.stringify({
                label: scope.label,
                queue: [card.id, ...queue.map((c) => c.id)],
                total,
                done,
                remembered,
                again: [...again],
                shown,
              } satisfies Round),
            )
          })
          const backButton = el("button", "fc-prev", "‹ Назад")
          backButton.type = "button"
          backButton.title = "Предыдущая карточка"
          backButton.hidden = history.length === 0
          backButton.addEventListener("click", stepBack)
          const flip = el(
            "button",
            "fc-flip",
            deck.kind === "theorem" ? "Показать формулировку" : "Показать определение",
          )
          flip.type = "button"
          const no = el("button", "fc-no", "Не помню")
          const yes = el("button", "fc-yes", "Помню")
          no.type = yes.type = "button"
          no.hidden = yes.hidden = true
          actions.append(flip, no, yes, orderButton, backButton)

          const showAnswer = () => {
            papyrus.classList.add("is-open")
            unroll.removeAttribute("aria-hidden")
            fitFormulas(back)
            flip.hidden = true
            no.hidden = yes.hidden = false
            yes.focus()
          }
          const reveal = () => {
            if (open) return
            open = true
            const flipCard =
              document.documentElement.dataset.skin !== "babylon" &&
              !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
              typeof papyrus.animate === "function"
            if (!flipCard) return showAnswer()
            // «Вики»: the card turns over from the bottom up; on the way back it grows smoothly
            // to the height of the answer. The front stays visible until the card is edge-on.
            const from = papyrus.offsetHeight
            papyrus
              .animate(
                [
                  { transform: "perspective(1400px) rotateX(0deg)" },
                  { transform: "perspective(1400px) rotateX(90deg)" },
                ],
                { duration: 170, easing: "cubic-bezier(0.5, 0, 0.9, 0.6)" },
              )
              .finished.then(() => {
                showAnswer()
                const to = papyrus.offsetHeight
                papyrus.animate(
                  [
                    { transform: "perspective(1400px) rotateX(-90deg)", height: from + "px" },
                    { transform: "perspective(1400px) rotateX(0deg)", height: to + "px" },
                  ],
                  { duration: 380, easing: "cubic-bezier(0.2, 0.7, 0.25, 1)" },
                )
              })
          }
          const answer = (ok: boolean) => {
            const store = readProgress(course)
            history.push({
              card,
              entry: store[card.id] ? { ...store[card.id] } : undefined,
              queue: queue.slice(),
              done,
              remembered,
              again: new Set(again),
            })
            shown++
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
              // A forgotten card comes back after all the others, not in a small loop.
              queue.push(card)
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
            else if (e.key === "Backspace" && history.length) {
              e.preventDefault()
              stepBack()
            }
          })

          unroll.append(back)
          papyrus.append(front, unroll)
          view.append(meta, papyrus, actions)
          dialog.replaceChildren(header(`Карточки · ${scope.label}`), view)
          flip.focus()
        }

        /** Back to the previous card, closed, with its answer undone. */
        function stepBack() {
          const step = history.pop()
          if (!step) return
          const store = readProgress(course)
          if (step.entry) store[step.card.id] = step.entry
          else delete store[step.card.id]
          save(progressKey(course), JSON.stringify(store))
          queue = step.queue
          done = step.done
          remembered = step.remembered
          again = step.again
          shown--
          show(step.card)
        }

        const finish = () => {
          save(roundKey(course), null)
          const box = el("div", "fc-menu")
          box.append(
            el("p", "fc-summary", `Готово: с первого раза ${remembered} из ${total}.`),
            el("p", "fc-muted", again.size ? `На повтор ушло ${again.size}.` : "Без ошибок."),
          )
          const back = el("button", "fc-primary", "К списку колод")
          back.type = "button"
          back.addEventListener("click", menu)
          const buttons = el("div", "fc-scopes")
          if (history.length) {
            const last = el("button", "fc-prev", "‹ Назад к последней карточке")
            last.type = "button"
            last.addEventListener("click", stepBack)
            buttons.append(last)
          }
          buttons.append(back)
          box.append(buttons)
          dialog.replaceChildren(header(`Карточки · ${scope.label}`), box)
          setKeys(null)
          back.focus()
        }
        show()
      }

      const start = () => {
        if (startWith === "page") {
          const scopes = buildScopes(deck, pageSlug, readProgress(course))
          session(scopes[0])
        } else menu()
      }

      // An unfinished round of this deck: go on from the card it stopped at, or start anew.
      const round = readRound(course)
      const all = deck.pages.flatMap((page) => page.cards.map((card) => ({ ...card, page })))
      const ids = new Set(all.map((card) => card.id))
      const left = round ? round.queue.filter((id) => ids.has(id)).length : 0
      if (!round || !left) return start()
      const box = el("div", "fc-menu fc-resume")
      const where = el("p", "fc-summary")
      where.append(
        document.createTextNode("Ты остановился в подборке "),
        el("strong", undefined, `«${round.label}»`),
        document.createTextNode(`: пройдено ${round.done} из ${round.total}, осталось ${left}.`),
      )
      const goOn = el("button", "fc-primary", "Продолжить с места")
      goOn.type = "button"
      goOn.addEventListener("click", () => session({ label: round.label, cards: all }, round))
      const anew = el("button", "fc-secondary", "Начать заново")
      anew.type = "button"
      anew.addEventListener("click", () => {
        save(roundKey(course), null)
        start()
      })
      const buttons = el("div", "fc-scopes")
      buttons.append(goOn, anew)
      box.append(where, buttons)
      dialog.replaceChildren(header(`Карточки · ${deck.title}`), box)
      setKeys(null)
      goOn.focus()
    })
  }
  /** Course page: first pick the kind of cards, then the paragraphs inside it. */
  const choose = (course: string) => {
    dialog.replaceChildren(header("Карточки"), el("p", "fc-muted", "Загружаю колоды…"))
    setKeys(null)
    const other = siblingDeck(course)
    Promise.all([loadDeck(course), loadDeck(other)]).then(([first, second]) => {
      const decks = [first, second].filter((d): d is Deck => d !== null && d.pages.length > 0)
      if (decks.length < 2) return run(course, "course")
      const box = el("div", "fc-choose")
      for (const deck of decks.sort((a) => (a.kind === "theorem" ? 1 : -1))) {
        const cards = deck.pages.flatMap((p) => p.cards)
        const c = counts(cards, readProgress(deck.course))
        const option = el("button", "fc-choice")
        option.type = "button"
        option.append(
          el(
            "span",
            "fc-choice-name",
            deck.kind === "theorem" ? "Формулировки теорем" : "Определения",
          ),
          el("span", "fc-muted", `${c.known} из ${cards.length} знаю`),
          progressBar(c),
        )
        option.addEventListener("click", () => run(deck.course, "course"))
        box.append(option)
      }
      dialog.replaceChildren(header(`Карточки · ${decks[0].title}`), box)
      box.querySelector<HTMLButtonElement>("button")?.focus()
    })
  }

  if (startWith === "choose") choose(firstCourse)
  else run(firstCourse, startWith)
}

// ---------- toolbar ----------

function refreshToolbars() {
  // Course pages: a progress line per deck inside the discipline's tablet.
  for (const out of document.querySelectorAll<HTMLElement>(".course-deck-progress[data-deck]")) {
    const key = out.dataset.deck!
    const only = pagesOf(out.closest<HTMLElement>(".course-deck"))
    fetchDeck(key).then((raw) => {
      const data = narrow(raw, only)
      if (!data) return
      const all = data.pages.flatMap((p) => p.cards)
      const c = counts(all, readProgress(key))
      out.replaceChildren(progressBar(c), document.createTextNode(` ${c.known} из ${all.length}`))
    })
  }
  // Paragraph pages: one progress line per deck (definitions, theorem statements).
  for (const bar of document.querySelectorAll<HTMLElement>(".study-tools")) {
    const only = pagesOf(bar)
    for (const out of bar.querySelectorAll<HTMLElement>(".study-tools-progress[data-deck]")) {
      const key = out.dataset.deck!
      fetchDeck(key).then((raw) => {
        const deck = narrow(raw, only)
        if (!deck) return
        const all = deck.pages.flatMap((p) => p.cards)
        const c = counts(all, readProgress(key))
        const label = out.dataset.label
        out.replaceChildren(
          ...(label ? [el("span", "study-tools-progress-label", label)] : []),
          progressBar(c),
          el("span", "study-tools-progress-count", `${c.known} из ${all.length}`),
        )
        out.title = `Знаю ${c.known} · повторить ${c.learning} · новых ${c.new}`
      })
    }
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
function addRailButton(course: string, page: string, only?: string[]) {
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
  button.addEventListener("click", () => openTrainer(course, page, "course", only))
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
    if (course) addRailButton(course, page, pagesOf(bar))
    for (const button of bar.querySelectorAll<HTMLButtonElement>(".study-tools-deck")) {
      const deck = button.dataset.deck ?? course
      const open = () =>
        deck &&
        openTrainer(deck, page, button.dataset.scope === "page" ? "page" : "course", pagesOf(bar))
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
  // Course pages: one tablet per discipline; definitions and theorem statements inside it.
  for (const deck of document.querySelectorAll<HTMLButtonElement>(".course-deck[data-course]")) {
    const course = deck.dataset.course!
    const open = () =>
      openTrainer(course, "", deck.dataset.theorems ? "choose" : "course", pagesOf(deck))
    deck.addEventListener("click", open)
    window.addCleanup?.(() => deck.removeEventListener("click", open))
  }
  applySelfCheck(load(SELF_CHECK_KEY) === "1")
  refreshToolbars()
  measureTopBar()
}

// ---------- where the reader was on each page (for the previous / next arrows) ----------

const SCROLL_KEY = "hse-physics:scroll"
let restoreAfterPager = false

function readScrolls(): Record<string, number> {
  try {
    return JSON.parse(load(SCROLL_KEY) ?? "{}") as Record<string, number>
  } catch {
    return {}
  }
}

function rememberScroll() {
  const slug = document.body.dataset.slug
  if (!slug) return
  const all = readScrolls()
  delete all[slug]
  all[slug] = Math.round(window.scrollY)
  // Keep the last 300 pages.
  const slugs = Object.keys(all)
  for (const old of slugs.slice(0, Math.max(0, slugs.length - 300))) delete all[old]
  save(SCROLL_KEY, JSON.stringify(all))
}

let scrollTimer = 0
window.addEventListener(
  "scroll",
  () => {
    window.clearTimeout(scrollTimer)
    scrollTimer = window.setTimeout(rememberScroll, 200)
  },
  { passive: true },
)

// The arrows at the bottom open the next page where the reader left it last time.
document.addEventListener(
  "click",
  (e) => {
    const link = (e.target as Element | null)?.closest?.(".study-pager a")
    if (!link) return
    window.clearTimeout(scrollTimer)
    rememberScroll()
    restoreAfterPager = true
  },
  true,
)

document.addEventListener("nav", () => {
  if (!restoreAfterPager) return
  restoreAfterPager = false
  const y = readScrolls()[document.body.dataset.slug ?? ""]
  // After the page has laid out its toolbar and panels.
  if (y) requestAnimationFrame(() => window.scrollTo({ top: y, behavior: "instant" }))
})

document.addEventListener("nav", setupStudyTools)
window.addEventListener("resize", measureTopBar)
