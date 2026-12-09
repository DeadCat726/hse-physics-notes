// Home page tablets (I–IV) with a crumbling transition, course pages (exams, rock painting)
// and the marker for the active heading in the page contents.

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
/** The site's style (skins/*.scss): «Вики» by default. */
const isBabylon = () => document.documentElement.dataset.skin === "babylon"
const DESKTOP = "(min-width: 1200px)"

function homeAssetsPath() {
  const depth = (document.body.dataset.slug ?? "").split("/").length - 1
  return (depth > 0 ? "../".repeat(depth) : "./") + "static/home/"
}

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

// ---------- the home page ----------

/** Jittered grid of shards, so every tablet breaks along its own lines. */
function shardShapes(cols = 3, rows = 4) {
  const pts: [number, number][][] = []
  for (let r = 0; r <= rows; r++) {
    pts.push([])
    for (let c = 0; c <= cols; c++) {
      const edgeX = c === 0 || c === cols
      const edgeY = r === 0 || r === rows
      const x = (100 * c) / cols + (edgeX ? 0 : (Math.random() - 0.5) * (60 / cols))
      const y = (100 * r) / rows + (edgeY ? 0 : (Math.random() - 0.5) * (60 / rows))
      pts[r].push([x, y])
    }
  }
  const shapes: { poly: string; cx: number; cy: number }[] = []
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const quad = [pts[r][c], pts[r][c + 1], pts[r + 1][c + 1], pts[r + 1][c]]
      const cx = quad.reduce((a, p) => a + p[0], 0) / 4
      const cy = quad.reduce((a, p) => a + p[1], 0) / 4
      shapes.push({
        poly: quad.map(([x, y]) => `${x.toFixed(1)}% ${y.toFixed(1)}%`).join(","),
        cx,
        cy,
      })
    }
  return shapes
}

function crumble(target: HTMLElement, tablets: HTMLElement[]) {
  const go = () => {
    const url = new URL((target as HTMLAnchorElement).href)
    const spa = (window as unknown as { spaNavigate?: (u: URL) => void }).spaNavigate
    if (spa) spa(url)
    else window.location.href = url.toString()
  }
  if (reducedMotion()) return go()

  const layer = document.createElement("div")
  layer.className = "home-fall"
  document.documentElement.append(layer)
  const root = getComputedStyle(document.documentElement)
  const sand = root.getPropertyValue("--home-sand").trim() || "#d9a066"
  const veil = root.getPropertyValue("--home-dust").trim() || "#e3c39a"

  tablets.forEach((tablet, t) => {
    const rect = tablet.getBoundingClientRect()
    // The tablet you pressed cracks first, the others a moment later.
    const start = tablet === target ? 0 : 90 + t * 55
    tablet.animate(
      [
        { transform: "translate(0,0)" },
        { transform: "translate(-2px,1px)" },
        { transform: "translate(2px,-1px)" },
        { transform: "translate(0,0)" },
      ],
      { duration: 120, delay: start },
    )
    for (const { poly, cx, cy } of shardShapes()) {
      const piece = tablet.cloneNode(true) as HTMLElement
      piece.classList.add("home-shard")
      Object.assign(piece.style, {
        left: rect.left + "px",
        top: rect.top + "px",
        width: rect.width + "px",
        height: rect.height + "px",
        clipPath: `polygon(${poly})`,
        transformOrigin: `${cx}% ${cy}%`,
      })
      layer.append(piece)
      // Lower pieces go first; pieces drift away from the middle and tumble.
      const spread = (cx - 50) / 50
      const dx = spread * (30 + Math.random() * 60) + (Math.random() - 0.5) * 20
      const dy = window.innerHeight - rect.top + 80 + Math.random() * 120
      const rot = (spread || Math.random() - 0.5) * (25 + Math.random() * 50)
      piece.animate(
        [
          { transform: "translate(0,0) rotate(0)", opacity: 1 },
          {
            transform: `translate(${dx * 0.06}px, 3px) rotate(${rot * 0.05}deg)`,
            opacity: 1,
            offset: 0.14,
          },
          { transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg)`, opacity: 0.85 },
        ],
        {
          duration: 620 + Math.random() * 260,
          delay: start + 110 + (100 - cy) * 1.6 + Math.random() * 60,
          easing: "cubic-bezier(.55,0,1,.45)",
          fill: "forwards",
        },
      )
    }
    window.setTimeout(() => (tablet.style.visibility = "hidden"), start + 115)
  })
  document
    .querySelector(".home-title")
    ?.animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(-10px)" }], {
      duration: 420,
      delay: 200,
      fill: "forwards",
    })

  // Sand dust: fine ginger grains and soft clouds rising where the tablets broke.
  const dust = document.createElement("div")
  dust.className = "home-dust"
  document.documentElement.append(dust)
  for (const tablet of tablets) {
    const rect = tablet.getBoundingClientRect()
    for (let i = 0; i < 4; i++) {
      const cloud = document.createElement("span")
      cloud.className = "home-cloud"
      const size = 120 + Math.random() * 160
      Object.assign(cloud.style, {
        left: rect.left + Math.random() * rect.width - size / 2 + "px",
        top: rect.top + rect.height * (0.5 + Math.random() * 0.5) - size / 2 + "px",
        width: size + "px",
        height: size + "px",
      })
      dust.append(cloud)
      cloud.animate(
        [
          { transform: "scale(.3)", opacity: 0 },
          { opacity: 0.75, offset: 0.35 },
          { transform: `translate(${(Math.random() - 0.5) * 80}px, -60px) scale(1.4)`, opacity: 0 },
        ],
        {
          duration: 1100 + Math.random() * 300,
          delay: 180 + Math.random() * 250,
          fill: "forwards",
        },
      )
    }
    for (let i = 0; i < 70; i++) {
      const grain = document.createElement("span")
      grain.className = "home-grain"
      const size = 1 + Math.random() * 2.6
      Object.assign(grain.style, {
        left: rect.left + Math.random() * rect.width + "px",
        top: rect.top + Math.random() * rect.height + "px",
        width: size + "px",
        height: size * (0.6 + Math.random() * 0.8) + "px",
        background: sand,
      })
      dust.append(grain)
      grain.animate(
        [
          { transform: "translate(0,0)", opacity: 0 },
          { opacity: 0.9, offset: 0.15 },
          {
            transform: `translate(${(Math.random() - 0.5) * 140}px, ${40 + Math.random() * 240}px)`,
            opacity: 0,
          },
        ],
        {
          duration: 700 + Math.random() * 500,
          delay: 150 + Math.random() * 300,
          easing: "cubic-bezier(.3,.1,.7,1)",
          fill: "forwards",
        },
      )
    }
  }
  dust.animate([{ backgroundColor: "transparent" }, { backgroundColor: veil }], {
    duration: 450,
    delay: 600,
    fill: "forwards",
  })

  window.setTimeout(() => {
    layer.remove()
    const settle = () => {
      document.removeEventListener("nav", settle)
      const fade = dust.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 550,
        fill: "forwards",
      })
      fade.onfinish = () => dust.remove()
    }
    document.addEventListener("nav", settle)
    go()
  }, 1050)
}

const ROMAN = ["I", "II", "III", "IV"]

function setupHome() {
  const article = document.querySelector<HTMLElement>("article")
  if (!article) return
  const skin = isBabylon() ? "babylon" : "wiki"
  const old = article.querySelector<HTMLElement>(".home-stage")
  if (old?.dataset.skin === skin) return
  old?.remove()
  const links = [
    ...article.querySelectorAll<HTMLAnchorElement>(":scope > :not(.home-stage) li a.internal"),
  ]
  if (links.length < 4) return
  const stage = document.createElement("div")
  stage.className = "home-stage"
  stage.dataset.skin = skin
  if (skin === "wiki") {
    // «Вики»: the word in the site's colours and four plain buttons the size of the tablets.
    const title = document.createElement("h1")
    title.className = "home-title"
    title.textContent = "Физика"
    const row = document.createElement("nav")
    row.className = "home-tablets"
    row.setAttribute("aria-label", "Курсы")
    links.slice(0, 4).forEach((link, i) => {
      const button = document.createElement("a")
      button.className = "home-tablet internal"
      button.href = link.href
      button.dataset.noPopover = "true"
      button.setAttribute("aria-label", `${ROMAN[i]} курс`)
      const numeral = document.createElement("span")
      numeral.className = "home-numeral"
      numeral.textContent = ROMAN[i]
      const label = document.createElement("span")
      label.className = "home-label"
      label.textContent = "курс"
      button.append(numeral, label)
      row.append(button)
    })
    stage.append(title, row)
    article.prepend(stage)
    return
  }
  // Pictures: a light and a dark version, upright tablets and, for phones, strips.
  const base = homeAssetsPath()
  const picture = (file: string, className: string, alt = "") => {
    const img = document.createElement("img")
    img.src = base + file
    img.className = className
    img.alt = alt
    img.decoding = "async"
    img.draggable = false
    return img
  }
  const title = document.createElement("h1")
  title.className = "home-title"
  title.append(
    picture("title-light.webp", "for-light", "Физика"),
    picture("title-dark.webp", "for-dark", "Физика"),
  )
  stage.append(title)
  const row = document.createElement("nav")
  row.className = "home-tablets"
  row.setAttribute("aria-label", "Курсы")
  const tablets: HTMLElement[] = []
  links.slice(0, 4).forEach((link, i) => {
    const tablet = document.createElement("a")
    tablet.className = "home-tablet"
    tablet.href = link.href
    tablet.dataset.noPopover = "true"
    tablet.setAttribute("aria-label", `${link.textContent?.trim() ?? i + 1} курс`)
    const n = i + 1
    tablet.append(
      picture(`tablet-v-light-${n}.webp`, "upright for-light"),
      picture(`tablet-v-dark-${n}.webp`, "upright for-dark"),
      picture(`tablet-h-light-${n}.webp`, "strip for-light"),
      picture(`tablet-h-dark-${n}.webp`, "strip for-dark"),
    )
    tablet.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return
      event.preventDefault()
      event.stopPropagation()
      crumble(tablet, tablets)
    })
    tablets.push(tablet)
    row.append(tablet)
  })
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

// ---------- exam date: our own small calendar, in the colours of the style and theme ----------

const MONTHS = [
  "январь",
  "февраль",
  "март",
  "апрель",
  "май",
  "июнь",
  "июль",
  "август",
  "сентябрь",
  "октябрь",
  "ноябрь",
  "декабрь",
]
const CALENDAR_ICON =
  '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>'

const isoDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`

/** A button with the chosen date and a month grid under it. */
function datePicker(onChange: () => void) {
  let value = ""
  const wrap = document.createElement("div")
  wrap.className = "exam-date-picker"
  const button = document.createElement("button")
  button.type = "button"
  button.className = "exam-date-button"
  button.setAttribute("aria-haspopup", "dialog")
  button.setAttribute("aria-expanded", "false")
  const label = document.createElement("span")
  const icon = document.createElement("span")
  icon.className = "exam-date-icon"
  icon.innerHTML = CALENDAR_ICON
  button.append(label, icon)
  const calendar = document.createElement("div")
  calendar.className = "exam-calendar"
  calendar.setAttribute("role", "dialog")
  calendar.setAttribute("aria-label", "Выбор даты")
  calendar.hidden = true
  wrap.append(button, calendar)

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  let month = new Date(today.getFullYear(), today.getMonth(), 1)

  const showLabel = () => {
    label.textContent = value
      ? new Date(value + "T00:00:00").toLocaleDateString("ru-RU", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : "Дата экзамена"
    button.classList.toggle("is-empty", !value)
    button.setAttribute(
      "aria-label",
      value ? "Дата экзамена: " + label.textContent : "Выбрать дату экзамена",
    )
  }

  const draw = () => {
    calendar.replaceChildren()
    const head = document.createElement("div")
    head.className = "exam-calendar-head"
    const step = (delta: number, text: string, name: string) => {
      const b = document.createElement("button")
      b.type = "button"
      b.className = "exam-calendar-step"
      b.textContent = text
      b.setAttribute("aria-label", name)
      b.addEventListener("click", () => {
        month = new Date(month.getFullYear(), month.getMonth() + delta, 1)
        draw()
      })
      return b
    }
    const title = document.createElement("span")
    title.className = "exam-calendar-title"
    title.textContent = `${MONTHS[month.getMonth()]} ${month.getFullYear()}`
    head.append(step(-1, "‹", "Предыдущий месяц"), title, step(1, "›", "Следующий месяц"))
    const grid = document.createElement("div")
    grid.className = "exam-calendar-grid"
    for (const day of ["пн", "вт", "ср", "чт", "пт", "сб", "вс"]) {
      const cell = document.createElement("span")
      cell.className = "exam-calendar-weekday"
      cell.textContent = day
      grid.append(cell)
    }
    const offset = (month.getDay() + 6) % 7
    for (let i = 0; i < offset; i++) grid.append(document.createElement("span"))
    const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
    for (let d = 1; d <= days; d++) {
      const date = new Date(month.getFullYear(), month.getMonth(), d)
      const iso = isoDate(date)
      const cell = document.createElement("button")
      cell.type = "button"
      cell.className = "exam-calendar-day"
      cell.textContent = String(d)
      if (iso === isoDate(today)) cell.classList.add("is-today")
      if (iso === value) cell.classList.add("is-chosen")
      if (date < today) cell.classList.add("is-past")
      cell.addEventListener("click", () => {
        value = iso
        showLabel()
        close()
        onChange()
        button.focus()
      })
      grid.append(cell)
    }
    calendar.append(head, grid)
  }

  const onOutside = (e: Event) => {
    if (!wrap.contains(e.target as Node)) close()
  }
  const open = () => {
    if (value) {
      const chosen = new Date(value + "T00:00:00")
      month = new Date(chosen.getFullYear(), chosen.getMonth(), 1)
    }
    draw()
    calendar.hidden = false
    button.setAttribute("aria-expanded", "true")
    document.addEventListener("pointerdown", onOutside, true)
    calendar.querySelector<HTMLButtonElement>(".is-chosen, .is-today, .exam-calendar-day")?.focus()
  }
  const close = () => {
    calendar.hidden = true
    button.setAttribute("aria-expanded", "false")
    document.removeEventListener("pointerdown", onOutside, true)
  }
  button.addEventListener("click", () => (calendar.hidden ? open() : close()))
  calendar.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      // Only the calendar closes, not the window around it.
      e.stopPropagation()
      close()
      button.focus()
    }
  })
  showLabel()

  return {
    element: wrap,
    get value() {
      return value
    },
    reset() {
      value = ""
      close()
      showLabel()
    },
    focus() {
      button.focus()
    },
  }
}

function examWidget(box: HTMLElement) {
  if (box.querySelector(".exam-form, .exam-add")) return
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
  const addButton = document.createElement("button")
  addButton.type = "button"
  addButton.className = "exam-add"
  addButton.textContent = "Добавить"
  addButton.addEventListener("click", () => openDialog())
  const render = () => {
    const exams = read().sort((a, b) => a.date.localeCompare(b.date))
    list.replaceChildren()
    // No exams yet: the form itself sits in the panel. Afterwards only «Добавить» stays,
    // and the form opens in a window.
    list.hidden = !exams.length
    addButton.hidden = !exams.length
    if (!exams.length) {
      if (form.parentElement !== box) box.append(form)
    } else if (form.parentElement === box) form.remove()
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
  const date = datePicker(() => (error.textContent = ""))
  const add = document.createElement("button")
  add.type = "submit"
  add.textContent = "Добавить"
  const error = document.createElement("p")
  error.className = "exam-error"
  form.append(select, date.element, add, error)

  // The window with the form, over the blurred page (like the cards).
  let closeDialog: (() => void) | null = null
  const openDialog = () => {
    const overlay = document.createElement("div")
    overlay.className = "fc-overlay exam-overlay"
    const dialog = document.createElement("div")
    dialog.className = "fc-dialog exam-dialog"
    dialog.setAttribute("role", "dialog")
    dialog.setAttribute("aria-modal", "true")
    dialog.setAttribute("aria-label", "Добавить экзамен")
    const top = document.createElement("div")
    top.className = "fc-top"
    const title = document.createElement("span")
    title.className = "fc-course"
    title.textContent = "Добавить экзамен"
    const x = document.createElement("button")
    x.type = "button"
    x.className = "fc-close"
    x.textContent = "×"
    x.setAttribute("aria-label", "Закрыть")
    top.append(title, x)
    dialog.append(top, form)
    overlay.append(dialog)
    document.body.append(overlay)
    document.body.classList.add("fc-open")
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDialog?.()
    }
    closeDialog = () => {
      document.removeEventListener("keydown", onKey)
      form.remove()
      overlay.remove()
      document.body.classList.remove("fc-open")
      closeDialog = null
      error.textContent = ""
      render()
      addButton.focus()
    }
    x.addEventListener("click", () => closeDialog?.())
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeDialog?.()
    })
    document.addEventListener("keydown", onKey)
    window.addCleanup?.(() => closeDialog?.())
    date.focus()
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault()
    if (!date.value) {
      error.textContent = "Выбери дату."
      return
    }
    error.textContent = ""
    store(key, JSON.stringify([...read(), { name: select.value, date: date.value }]))
    date.reset()
    if (closeDialog) closeDialog()
    else render()
  })
  box.append(list, addButton)
  render()
}

// Empty courses get a picture: III — friends at a campfire, IV — a galaxy. Each comes in four
// versions (quartz/static/course-art/<name>-<style>-<theme>.webp) and follows the style and theme.
const COURSE_ART: Record<string, { name: string; alt: string }> = {
  "курс-3": { name: "campfire", alt: "Двое у костра под звёздным небом" },
  "курс-4": { name: "galaxy", alt: "Спиральная галактика" },
}

function courseArtSrc(name: string) {
  const skin = isBabylon() ? "babylon" : "wiki"
  const theme = document.documentElement.getAttribute("saved-theme") === "dark" ? "dark" : "light"
  return homeAssetsPath().replace(/home\/$/, "course-art/") + `${name}-${skin}-${theme}.webp`
}

function updateCourseArt() {
  for (const img of document.querySelectorAll<HTMLImageElement>("article img.course-art")) {
    const src = courseArtSrc(img.dataset.art!)
    if (img.getAttribute("src") !== src) img.src = src
  }
}
document.addEventListener("skinchange", updateCourseArt)
document.addEventListener("themechange", updateCourseArt)

function setupCourse() {
  const article = document.querySelector<HTMLElement>("article")
  const picture = COURSE_ART[document.body.dataset.slug ?? ""]
  if (
    article &&
    !article.querySelector(".study-tiles") &&
    !article.querySelector(".rock-art, .course-art")
  ) {
    if (picture) {
      const img = document.createElement("img")
      img.className = "course-art"
      img.dataset.art = picture.name
      img.alt = picture.alt
      img.decoding = "async"
      img.src = courseArtSrc(picture.name)
      article.append(img)
    } else article.append(svg(ROCK_ART))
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

// ---------- the active heading in the page contents ----------

let stopMarker: (() => void) | null = null
function setupTocMarker() {
  stopMarker?.()
  stopMarker = null
  const toc = document.querySelector<HTMLElement>(".sidebar .toc .toc-content")
  if (!toc) return
  const links = [...toc.querySelectorAll<HTMLAnchorElement>("a[href*='#']")]
  const byId = new Map(links.map((link) => [decodeURIComponent(link.hash.slice(1)), link]))
  const headings = [
    ...document.querySelectorAll<HTMLElement>("article :is(h2, h3, h4)[id]"),
  ].filter((heading) => byId.has(heading.id))
  if (!headings.length) return
  toc.classList.add("has-reading-marker")
  let current: HTMLAnchorElement | undefined
  const markActiveLink = (link: HTMLAnchorElement) => {
    if (link === current) return
    current?.classList.remove("is-here")
    link.classList.add("is-here")
    current = link
  }
  const update = () => {
    let active = headings[0]
    for (const h of headings) if (h.getBoundingClientRect().top < 170) active = h
    const root = document.documentElement
    // At the end of the page, the last sections may never reach the reading line.
    if (
      root.scrollHeight > root.clientHeight &&
      window.scrollY + root.clientHeight >= root.scrollHeight - 1
    ) {
      const id = decodeURIComponent(window.location.hash.slice(1))
      const target = headings.find((heading) => heading.id === id)
      active =
        target && target.getBoundingClientRect().top >= 0 ? target : headings[headings.length - 1]
    }
    markActiveLink(byId.get(active.id)!)
  }
  let frame = 0
  let scrollIdle: number | undefined
  const resumeScrollTracking = () => {
    window.clearTimeout(scrollIdle)
    scrollIdle = undefined
  }
  const holdClickTarget = () => {
    window.clearTimeout(scrollIdle)
    scrollIdle = window.setTimeout(resumeScrollTracking, 150)
  }
  const onScroll = () => {
    if (scrollIdle !== undefined) {
      holdClickTarget()
      return
    }
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(update)
  }
  const onTocClick = (event: MouseEvent) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return
    if (!(event.target instanceof Element)) return
    const link = event.target.closest("a")
    if (!link || !headings.some((heading) => byId.get(heading.id) === link)) return
    // The router scrolls the page. Keep the chosen marker while it passes other headings.
    cancelAnimationFrame(frame)
    holdClickTarget()
    markActiveLink(link)
  }
  window.addEventListener("scroll", onScroll, { passive: true })
  window.addEventListener("wheel", resumeScrollTracking, { passive: true })
  window.addEventListener("pointerdown", resumeScrollTracking, { passive: true })
  toc.addEventListener("click", onTocClick)
  stopMarker = () => {
    window.removeEventListener("scroll", onScroll)
    window.removeEventListener("wheel", resumeScrollTracking)
    window.removeEventListener("pointerdown", resumeScrollTracking)
    toc.removeEventListener("click", onTocClick)
    resumeScrollTracking()
    cancelAnimationFrame(frame)
    current?.classList.remove("is-here")
    toc.classList.remove("has-reading-marker")
  }
  window.addCleanup?.(() => stopMarker?.())
  update()
}

// ---------- scrolls: a rolled-up theorem or proof opens on a click anywhere ----------

function setupScrolls() {
  const scrolls = document.querySelectorAll<HTMLElement>(
    'article .callout.is-collapsible:is([data-callout="theorem"], [data-callout="proof"])',
  )
  for (const scroll of scrolls) {
    // Unroll and roll up smoothly, like the papyrus of the cards.
    const content = scroll.querySelector<HTMLElement>(":scope > .callout-content")
    let folded = scroll.classList.contains("is-collapsed")
    const watcher = new MutationObserver(() => {
      const now = scroll.classList.contains("is-collapsed")
      if (!content || now === folded || reducedMotion() || !isBabylon()) {
        folded = now
        return
      }
      folded = now
      const full = content.scrollHeight
      content.animate(
        now
          ? [
              { height: full + "px", opacity: 1 },
              { height: "0px", opacity: 0 },
            ]
          : [
              { height: "0px", opacity: 0 },
              { height: full + "px", opacity: 1 },
            ],
        { duration: 450, easing: "cubic-bezier(.25,.8,.3,1)" },
      )
    })
    watcher.observe(scroll, { attributes: true, attributeFilter: ["class"] })
    window.addCleanup?.(() => watcher.disconnect())
    const open = (event: Event) => {
      if (!scroll.classList.contains("is-collapsed")) return
      if ((event.target as HTMLElement).closest(".callout-title")) return
      scroll.querySelector<HTMLElement>(":scope > .callout-title")?.click()
    }
    scroll.addEventListener("click", open)
    window.addCleanup?.(() => scroll.removeEventListener("click", open))
  }
}

// ---------- «Вавилонская школа»: the proof rolls up inside its theorem's scroll ----------

// The build puts the proof (and the remarks before it) inside the theorem's callout and marks
// them `nested-in-scroll`. «Вики» keeps them as separate blocks after the theorem.
const nestedBlocks = new WeakMap<HTMLElement, { blocks: Element[]; after: Element }>()

function placeProofs() {
  const nest = isBabylon()
  for (const theorem of document.querySelectorAll<HTMLElement>("article .callout.has-proof")) {
    const content = theorem.querySelector<HTMLElement>(":scope > .callout-content")
    if (!content) continue
    let saved = nestedBlocks.get(theorem)
    if (!saved) {
      // The theorem's outermost Obsidian wrapper: the blocks go back right after it.
      let after: Element = theorem
      while (
        after.parentElement &&
        after.parentElement.tagName === "DIV" &&
        after.parentElement.children.length === 1 &&
        /(^|\s)el-/.test(after.parentElement.className)
      )
        after = after.parentElement
      saved = { blocks: [...content.querySelectorAll(":scope > .nested-in-scroll")], after }
      nestedBlocks.set(theorem, saved)
    }
    if (!saved.blocks.length) continue
    const inside = saved.blocks[0].parentElement === content
    if (nest && !inside) content.append(...saved.blocks)
    else if (!nest && inside) saved.after.after(...saved.blocks)
  }
}

document.addEventListener("skinchange", () => {
  placeProofs()
  if (document.body.dataset.slug === "index") setupHome()
})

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
  placeProofs()
  setupScrolls()
  if (note) setupTocMarker()
  else {
    stopMarker?.()
    stopMarker = null
  }
}

document.addEventListener("nav", setupPage)
