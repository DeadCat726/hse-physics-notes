// Home page tablets (I–IV) with a crumbling transition, course pages (exams, rock painting)
// and the little stone man who walks along the page contents.

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
const DESKTOP = "(min-width: 1200px)"

function store(key: string, value?: string | null) {
  try {
    if (value === undefined) return localStorage.getItem(key)
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    // Storage may be unavailable; the widget then works for this visit only.
  }
  return null
}

const svg = (markup: string) => {
  const box = document.createElement("span")
  box.innerHTML = markup
  return box.firstElementChild as SVGElement
}

// ---------- "ФИЗИКА" cut into clay with wedges ----------

type Stroke = [number, number, number, number]
const LETTERS: Record<string, Stroke[]> = {
  Ф: [
    [30, 6, 30, 74],
    [30, 20, 11, 27],
    [11, 27, 11, 47],
    [11, 47, 30, 55],
    [30, 20, 49, 27],
    [49, 27, 49, 47],
    [49, 47, 30, 55],
  ],
  И: [
    [10, 8, 10, 72],
    [50, 8, 50, 72],
    [50, 10, 11, 70],
  ],
  З: [
    [12, 10, 47, 10],
    [47, 10, 27, 38],
    [27, 38, 48, 44],
    [48, 44, 40, 70],
    [40, 70, 11, 70],
  ],
  К: [
    [11, 8, 11, 72],
    [48, 8, 13, 40],
    [13, 40, 49, 72],
  ],
  А: [
    [30, 6, 9, 72],
    [30, 6, 51, 72],
    [17, 48, 43, 48],
  ],
}

function wedge([x1, y1, x2, y2]: Stroke, w = 5.2) {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1
  const dx = (x2 - x1) / len
  const dy = (y2 - y1) / len
  const nx = -dy
  const ny = dx
  const p = (x: number, y: number) => `${x.toFixed(1)},${y.toFixed(1)}`
  return [
    p(x1 - dx * w * 0.9, y1 - dy * w * 0.9),
    p(x1 + nx * w, y1 + ny * w),
    p(x2 + nx * 1, y2 + ny * 1),
    p(x2 - nx * 1, y2 - ny * 1),
    p(x1 - nx * w, y1 - ny * w),
  ].join(" ")
}

function carvedTitle(word: string) {
  const step = 66
  const width = word.length * step
  const shapes = [...word]
    .map((letter, i) =>
      (LETTERS[letter] ?? [])
        .map((stroke) => {
          const shifted: Stroke = [stroke[0] + i * step, stroke[1], stroke[2] + i * step, stroke[3]]
          return `<polygon class="cut-light" transform="translate(1.4 1.6)" points="${wedge(shifted)}"/><polygon class="cut" points="${wedge(shifted)}"/>`
        })
        .join(""),
    )
    .join("")
  return svg(
    `<svg class="home-title" viewBox="-6 0 ${width + 6} 82" role="img" aria-label="${word}">${shapes}</svg>`,
  )
}

// ---------- the home page ----------

function crumble(target: HTMLAnchorElement, tablets: HTMLElement[]) {
  const go = () => {
    const url = new URL(target.href)
    const spa = (window as unknown as { spaNavigate?: (u: URL) => void }).spaNavigate
    if (spa) spa(url)
    else window.location.href = url.toString()
  }
  if (reducedMotion()) return go()

  // Irregular shards (polygons in %), reused for every tablet.
  const shards = [
    "0 0,46% 0,38% 30%,0 41%",
    "46% 0,100% 0,100% 26%,61% 37%,38% 30%",
    "0 41%,38% 30%,61% 37%,52% 66%,0 72%",
    "61% 37%,100% 26%,100% 63%,52% 66%",
    "0 72%,52% 66%,47% 100%,0 100%",
    "52% 66%,100% 63%,100% 100%,47% 100%",
  ]
  const layer = document.createElement("div")
  layer.className = "home-fall"
  document.documentElement.append(layer)

  tablets.forEach((tablet, t) => {
    const rect = tablet.getBoundingClientRect()
    const first = tablet.contains(target) ? 0 : 120 + t * 70
    for (const shape of shards) {
      const piece = tablet.cloneNode(true) as HTMLElement
      piece.classList.add("home-shard")
      Object.assign(piece.style, {
        left: rect.left + "px",
        top: rect.top + "px",
        width: rect.width + "px",
        height: rect.height + "px",
        clipPath: `polygon(${shape})`,
      })
      layer.append(piece)
      const dx = (Math.random() - 0.5) * 120
      const dy = 380 + Math.random() * 420
      const rot = (Math.random() - 0.5) * 70
      piece.animate(
        [
          { transform: "translate(0,0) rotate(0)", opacity: 1 },
          {
            transform: `translate(${dx * 0.15}px, -6px) rotate(${rot * 0.1}deg)`,
            opacity: 1,
            offset: 0.12,
          },
          { transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg)`, opacity: 0 },
        ],
        {
          duration: 900 + Math.random() * 400,
          delay: first + Math.random() * 120,
          easing: "cubic-bezier(.45,0,.85,.55)",
          fill: "forwards",
        },
      )
    }
    tablet.style.visibility = "hidden"
  })
  document
    .querySelector(".home-title")
    ?.animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(-12px)" }], {
      duration: 600,
      delay: 300,
      fill: "forwards",
    })

  // Clay dust rises and fills the screen, then settles on the course page.
  const dust = document.createElement("div")
  dust.className = "home-dust"
  for (let i = 0; i < 46; i++) {
    const mote = document.createElement("span")
    const size = 3 + Math.random() * 9
    Object.assign(mote.style, {
      left: Math.random() * 100 + "%",
      top: 40 + Math.random() * 60 + "%",
      width: size + "px",
      height: size + "px",
    })
    dust.append(mote)
    mote.animate(
      [
        { transform: "translate(0,0)", opacity: 0 },
        { opacity: 0.8, offset: 0.3 },
        {
          transform: `translate(${(Math.random() - 0.5) * 160}px, ${-80 - Math.random() * 220}px)`,
          opacity: 0,
        },
      ],
      { duration: 1300 + Math.random() * 700, delay: 200 + Math.random() * 500, fill: "forwards" },
    )
  }
  document.documentElement.append(dust)
  const dustColor =
    getComputedStyle(document.documentElement).getPropertyValue("--home-dust").trim() || "#dcc6a2"
  dust.animate([{ backgroundColor: "transparent" }, { backgroundColor: dustColor }], {
    duration: 700,
    delay: 650,
    fill: "forwards",
  })

  window.setTimeout(() => {
    layer.remove()
    const settle = () => {
      document.removeEventListener("nav", settle)
      const fade = dust.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 700,
        fill: "forwards",
      })
      fade.onfinish = () => dust.remove()
    }
    document.addEventListener("nav", settle)
    go()
  }, 1350)
}

function setupHome() {
  const article = document.querySelector<HTMLElement>("article")
  if (!article || article.querySelector(".home-stage")) return
  const links = [...article.querySelectorAll<HTMLAnchorElement>("li a.internal")]
  if (links.length < 4) return
  const stage = document.createElement("div")
  stage.className = "home-stage"
  stage.append(carvedTitle("ФИЗИКА"))
  const row = document.createElement("nav")
  row.className = "home-tablets"
  row.setAttribute("aria-label", "Курсы")
  const tablets: HTMLElement[] = []
  for (const link of links.slice(0, 4)) {
    const tablet = document.createElement("a")
    tablet.className = "home-tablet"
    tablet.href = link.href
    tablet.dataset.noPopover = "true"
    const numeral = document.createElement("span")
    numeral.className = "home-numeral"
    numeral.textContent = link.textContent?.trim() ?? ""
    const label = document.createElement("span")
    label.className = "home-label"
    label.textContent = "курс"
    tablet.append(numeral, label)
    tablet.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return
      event.preventDefault()
      event.stopPropagation()
      crumble(tablet, tablets)
    })
    tablets.push(tablet)
    row.append(tablet)
  }
  stage.append(row)
  article.prepend(stage)
}

// ---------- course pages ----------

const ROCK_ART = `<svg class="rock-art" viewBox="0 0 320 200" role="img" aria-label="Наскальный рисунок: охотник и бизон">
<g fill="none" stroke-linecap="round" stroke-linejoin="round">
<path d="M150 92c18-22 58-26 86-14 18 8 30 4 40 14 8 8 6 24-4 32-10 9-26 8-38 12-22 8-52 10-74 2-14-5-22-16-20-30 1-6 4-11 10-16z"/>
<path d="M266 82c8-8 14-20 10-30M276 92c10-4 18-14 18-24"/>
<path d="M174 134l-6 34M196 138l2 32M238 134l-4 34M256 128l8 36"/>
<path d="M150 96c-6 6-12 6-16 2"/>
<circle cx="70" cy="74" r="8"/>
<path d="M70 82v42M70 96l-18 12M70 96l22-6M70 124l-14 40M70 124l14 40"/>
<path d="M60 108l96-30M150 76l8 2-6 6"/>
</g>
<g class="rock-dots"><circle cx="40" cy="30" r="3"/><circle cx="52" cy="24" r="2.4"/><circle cx="290" cy="34" r="2.6"/><circle cx="110" cy="180" r="2.2"/><circle cx="300" cy="170" r="3"/></g>
<path class="rock-hand" d="M20 168c-4-12 0-20 4-14l2 8 1-18c0-5 6-5 6 0l1 14 1-18c1-5 7-5 7 0v18l2-14c1-5 7-4 6 1l-2 18 4-8c3-5 8-2 6 3l-8 20c-4 8-24 8-30-10z"/>
</svg>`

function examWidget(box: HTMLElement) {
  if (box.querySelector(".exam-form")) return
  const key = "hse-physics:exams:" + (box.dataset.page ?? "")
  const options = (box.dataset.options ?? "").split("|").filter(Boolean)
  type Exam = { name: string; date: string }
  const read = (): Exam[] => {
    try {
      return JSON.parse(store(key) ?? "[]") as Exam[]
    } catch {
      return []
    }
  }
  const list = document.createElement("ul")
  list.className = "exam-list"
  const render = () => {
    const exams = read().sort((a, b) => a.date.localeCompare(b.date))
    list.replaceChildren()
    if (!exams.length) {
      const empty = document.createElement("li")
      empty.className = "exam-empty"
      empty.textContent = "Добавь экзамены — здесь будет обратный отсчёт."
      list.append(empty)
    }
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    for (const exam of exams) {
      const item = document.createElement("li")
      const when = new Date(exam.date + "T00:00:00")
      const days = Math.round((when.getTime() - today.getTime()) / 86400000)
      const name = document.createElement("span")
      name.className = "exam-name"
      name.textContent = exam.name
      const date = document.createElement("span")
      date.className = "exam-date"
      date.textContent =
        when.toLocaleDateString("ru-RU", { day: "numeric", month: "short" }) +
        " · " +
        (days > 0 ? `через ${days} дн.` : days === 0 ? "сегодня" : "прошёл")
      if (days >= 0 && days <= 7) item.classList.add("is-soon")
      const remove = document.createElement("button")
      remove.type = "button"
      remove.className = "exam-remove"
      remove.textContent = "×"
      remove.setAttribute("aria-label", "Удалить экзамен " + exam.name)
      remove.addEventListener("click", () => {
        store(
          key,
          JSON.stringify(
            read().filter((e) => e !== exam && !(e.name === exam.name && e.date === exam.date)),
          ),
        )
        render()
      })
      item.append(name, date, remove)
      list.append(item)
    }
  }
  const form = document.createElement("form")
  form.className = "exam-form"
  const select = document.createElement("select")
  select.setAttribute("aria-label", "Дисциплина")
  for (const name of options) select.add(new Option(name, name))
  const date = document.createElement("input")
  date.type = "date"
  date.required = true
  date.setAttribute("aria-label", "Дата экзамена")
  const add = document.createElement("button")
  add.type = "submit"
  add.textContent = "Добавить"
  const error = document.createElement("p")
  error.className = "exam-error"
  form.append(select, date, add, error)
  form.addEventListener("submit", (event) => {
    event.preventDefault()
    if (!date.value) {
      error.textContent = "Выбери дату."
      return
    }
    error.textContent = ""
    store(key, JSON.stringify([...read(), { name: select.value, date: date.value }]))
    date.value = ""
    render()
  })
  date.addEventListener("input", () => (error.textContent = ""))
  box.append(list, form)
  render()
}

function setupCourse() {
  const article = document.querySelector<HTMLElement>("article")
  if (article && !article.querySelector(".study-tiles") && !article.querySelector(".rock-art")) {
    const art = svg(ROCK_ART)
    article.append(art)
  }
  const tools = document.querySelector<HTMLElement>(".course-tools")
  if (!tools) return
  const exams = tools.querySelector<HTMLElement>(".exam-widget")
  if (exams) examWidget(exams)
  if (window.matchMedia(DESKTOP).matches) {
    const left = document.querySelector<HTMLElement>("#quartz-body > .sidebar.left")
    const right = document.querySelector<HTMLElement>("#quartz-body > .sidebar.right")
    const decks = tools.querySelector<HTMLElement>(".course-decks")
    if (right && decks) right.prepend(decks)
    if (left && exams) left.append(exams)
  }
}

// ---------- the stone man in the page contents ----------

const STONE_MAN = `<svg viewBox="0 0 20 24" width="16" height="19" aria-hidden="true"><g class="sm-body"><ellipse cx="10" cy="13" rx="6.5" ry="6"/><circle cx="10" cy="5" r="3.6"/></g><circle class="sm-eye" cx="11.3" cy="4.6" r=".8"/><path class="sm-legs" d="M7 18.5l-1.5 4M13 18.5l1.5 4"/></svg>`

let stopMarker: (() => void) | null = null
function setupTocMarker() {
  stopMarker?.()
  stopMarker = null
  const toc = document.querySelector<HTMLElement>(".sidebar .toc .toc-content")
  const headings = [...document.querySelectorAll<HTMLElement>("article :is(h2, h3, h4)[id]")]
  if (!toc || !headings.length) return
  toc.classList.add("has-stone-man")
  const man = document.createElement("span")
  man.className = "toc-stone-man"
  man.append(svg(STONE_MAN))
  toc.append(man)
  const linkFor = (id: string) =>
    [...toc.querySelectorAll<HTMLAnchorElement>("a")].find(
      (a) => decodeURIComponent(a.hash.slice(1)) === id,
    )
  let current = ""
  const update = () => {
    let active = headings[0]
    for (const h of headings) if (h.getBoundingClientRect().top < 170) active = h
    if (active.id === current) return
    const link = linkFor(active.id)
    if (!link) return
    current = active.id
    const top = link.getBoundingClientRect().top - toc.getBoundingClientRect().top + toc.scrollTop
    man.style.transform = `translateY(${top + link.offsetHeight / 2 - 10}px)`
    for (const a of toc.querySelectorAll("a.is-here")) a.classList.remove("is-here")
    link.classList.add("is-here")
    man.classList.remove("is-hopping")
    void man.offsetWidth
    man.classList.add("is-hopping")
  }
  let frame = 0
  const onScroll = () => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(update)
  }
  window.addEventListener("scroll", onScroll, { passive: true })
  stopMarker = () => window.removeEventListener("scroll", onScroll)
  window.addCleanup?.(() => stopMarker?.())
  update()
}

// ---------- page kinds ----------

function setupPage() {
  const slug = document.body.dataset.slug ?? ""
  const home = slug === "index"
  const course = /^курс-\d+$/.test(slug)
  const note = Boolean(document.querySelector("article .note-heading"))
  document.body.classList.toggle("is-home", home)
  document.body.classList.toggle("is-course", course)
  document.body.classList.toggle("is-note", note)
  if (home) setupHome()
  if (course) setupCourse()
  if (note) setupTocMarker()
  else {
    stopMarker?.()
    stopMarker = null
  }
}

document.addEventListener("nav", setupPage)
