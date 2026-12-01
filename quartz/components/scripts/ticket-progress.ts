const statuses = [
  ["", "Без отметки"],
  ["red", "🔴 Пока не понимаю"],
  ["yellow", "🟡 Надо повторить"],
  ["green", "🟢 Могу рассказать"],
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

function showTicketProgress() {
  for (const wrapper of document.querySelectorAll<HTMLElement>("article .ticket-progress")) {
    if (wrapper.firstElementChild || !wrapper.dataset.ticket) continue
    const key = "hse-physics:ticket:" + wrapper.dataset.ticket
    const choice = document.createElement("select")
    choice.setAttribute(
      "aria-label",
      "Понимание билета «" + wrapper.previousElementSibling?.textContent?.trim() + "»",
    )
    for (const [value, label] of statuses) choice.add(new Option(label, value))
    const saved = readStatus(key)
    choice.value = statuses.some(([status]) => status === saved) ? saved : ""
    choice.addEventListener("change", () => {
      memory.set(key, choice.value)
      try {
        if (choice.value) localStorage.setItem(key, choice.value)
        else localStorage.removeItem(key)
      } catch {
        // Keep the selection for this visit if storage is unavailable.
      }
    })
    wrapper.append(choice)
  }
}

document.addEventListener("nav", showTicketProgress)
document.addEventListener("render", showTicketProgress)
