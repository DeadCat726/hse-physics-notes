// Ticket "traffic light": three clay-coloured dots in a small "progress" frame.
const statuses = [
  ["red", "Пока не понимаю"],
  ["yellow", "Надо повторить"],
  ["green", "Могу рассказать"],
] as const
const memory = new Map<string, string>()

function readStatus(key: string) {
  if (memory.has(key)) return memory.get(key) ?? ""
  try {
    return localStorage.getItem(key) ?? ""
  } catch {
    return ""
  }
}

function writeStatus(key: string, value: string) {
  memory.set(key, value)
  try {
    if (value) localStorage.setItem(key, value)
    else localStorage.removeItem(key)
  } catch {
    // Keep the choice for this visit if storage is unavailable.
  }
}

function showTicketProgress() {
  for (const wrapper of document.querySelectorAll<HTMLElement>("article .ticket-progress")) {
    if (wrapper.firstElementChild || !wrapper.dataset.ticket) continue
    const key = "hse-physics:ticket:" + wrapper.dataset.ticket
    const name = wrapper.closest("li")?.querySelector("a")?.textContent?.trim() ?? "билет"
    const group = document.createElement("span")
    group.className = "tp-group"
    group.setAttribute("role", "group")
    group.setAttribute("aria-label", "Прогресс по билету «" + name + "»")
    const label = document.createElement("span")
    label.className = "tp-label"
    label.textContent = "прогресс"
    group.append(label)

    const dots: HTMLButtonElement[] = []
    const paint = (value: string) => {
      for (const dot of dots) dot.setAttribute("aria-pressed", String(dot.dataset.value === value))
      group.dataset.value = value
    }
    for (const [value, text] of statuses) {
      const dot = document.createElement("button")
      dot.type = "button"
      dot.className = "tp-dot tp-" + value
      dot.dataset.value = value
      dot.title = text
      dot.setAttribute("aria-label", text)
      dot.addEventListener("click", (event) => {
        // The tablet around is a link: a dot must not open the ticket.
        event.preventDefault()
        event.stopPropagation()
        const next = readStatus(key) === value ? "" : value
        writeStatus(key, next)
        paint(next)
      })
      dots.push(dot)
      group.append(dot)
    }
    paint(readStatus(key))
    wrapper.append(group)
  }
}

document.addEventListener("nav", showTicketProgress)
document.addEventListener("render", showTicketProgress)
