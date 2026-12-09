import type { QuartzComponent } from "./types"
import { FLASHCARD_COURSES, theoremDeckKey } from "../plugins/study-extras"

type StudyFile = {
  slug?: string
  studyLinks?: { slug: string }[]
  flashcardCourse?: string
  flashcards?: unknown[]
  theoremCards?: unknown[]
}

const yearPages = new WeakMap<object, Map<string, Set<string>>>()

/**
 * Pages of each year (курс-N): the hubs its page links to, what those hubs link to, and one
 * level further for hubs of hubs. Cards of a year come only from these pages.
 */
function pagesByYear(allFiles: StudyFile[]) {
  let years = yearPages.get(allFiles)
  if (years) return years
  years = new Map()
  const bySlug = new Map(allFiles.map((f) => [f.slug, f]))
  for (const file of allFiles) {
    if (!file.slug || !/^курс-\d+$/.test(file.slug)) continue
    const pages = new Set<string>()
    let level = (file.studyLinks ?? []).map((l) => l.slug)
    for (let depth = 0; depth < 3 && level.length; depth++) {
      const next: string[] = []
      for (const slug of level) {
        if (pages.has(slug)) continue
        pages.add(slug)
        for (const link of bySlug.get(slug)?.studyLinks ?? []) next.push(link.slug)
      }
      level = next
    }
    years.set(file.slug, pages)
  }
  yearPages.set(allFiles, years)
  return years
}

/** Cards of one discipline in a set of pages (or everywhere): totals and the pages with cards. */
function cardsIn(allFiles: StudyFile[], course: string, pages?: Set<string>) {
  let definitions = 0
  let theorems = 0
  const withCards: string[] = []
  for (const file of allFiles) {
    if (file.flashcardCourse !== course || !file.slug) continue
    if (pages && !pages.has(file.slug)) continue
    definitions += file.flashcards?.length ?? 0
    theorems += file.theoremCards?.length ?? 0
    withCards.push(file.slug)
  }
  return { definitions, theorems, pages: withCards }
}

/** 1 определение, 3 определения, 5 определений. */
function plural(n: number, one: string, few: string, many: string) {
  const d = n % 10
  const dd = n % 100
  if (d === 1 && dd !== 11) return `${n} ${one}`
  if (d >= 2 && d <= 4 && (dd < 12 || dd > 14)) return `${n} ${few}`
  return `${n} ${many}`
}

/**
 * Study toolbar under the title: definition cards of this paragraph and of the whole course,
 * progress, and the self-check switch. The client script fills in progress and moves the bar
 * under the note's own heading.
 */
const FULL_NAMES: Record<string, string> = {
  Матан: "Математический анализ",
  Линал: "Линейная алгебра",
  "Дифференциальные уравнения": "Дифференциальные уравнения",
}

/** Course page (курс-N): decks per discipline for the right column, exams for the left. */
const CourseTools: QuartzComponent = ({ fileData, allFiles }) => {
  const disciplines = new Map<
    string,
    { name: string; key?: string; total: number; theorems: number; pages: string[] }
  >()
  const year = pagesByYear(allFiles).get(fileData.slug ?? "")
  for (const { slug } of fileData.studyLinks ?? []) {
    const hub = allFiles.find((f) => f.slug === slug)
    const folder = hub?.relativePath?.split("/")[1]
    const course = slug.split("/")[1]
    if (!folder || disciplines.has(course)) continue
    const config = FLASHCARD_COURSES[course]
    const sum = cardsIn(allFiles, course, year)
    disciplines.set(course, {
      name: FULL_NAMES[folder] ?? folder,
      key: config?.key,
      total: sum.definitions,
      theorems: sum.theorems,
      pages: sum.pages,
    })
  }
  if (!disciplines.size) return null
  const list = [...disciplines.values()]
  return (
    <div class="course-tools">
      <section class="course-decks">
        <h3>Карточки</h3>
        {list.map(({ name, key, total, theorems, pages }) =>
          key && total ? (
            <button
              type="button"
              class="course-deck"
              data-course={key}
              data-theorems={theorems > 0 ? theoremDeckKey(key) : undefined}
              data-pages={JSON.stringify(pages)}
            >
              <span class="course-deck-name">{name}</span>
              <span class="course-deck-row">
                <span class="course-deck-count">
                  {plural(total, "определение", "определения", "определений")}
                </span>
                <span class="study-tools-progress course-deck-progress" data-deck={key}></span>
              </span>
              {theorems > 0 && (
                <span class="course-deck-row">
                  <span class="course-deck-count">
                    {plural(theorems, "формулировка", "формулировки", "формулировок")} теорем
                  </span>
                  <span
                    class="study-tools-progress course-deck-progress"
                    data-deck={theoremDeckKey(key)}
                  ></span>
                </span>
              )}
            </button>
          ) : (
            <div class="course-deck is-empty">
              <span class="course-deck-name">{name}</span>
              <span class="course-deck-count">карточек пока нет</span>
            </div>
          ),
        )}
      </section>
      <section
        class="exam-widget"
        data-page={fileData.slug}
        data-options={list.map((d) => d.name).join("|")}
      >
        <h3>Экзамены</h3>
      </section>
    </div>
  )
}

export const StudyTools: QuartzComponent = (props) => {
  const { fileData, allFiles } = props
  const slug = fileData.slug
  if (slug && /^курс-\d+$/.test(slug)) return CourseTools(props)
  if (!slug?.startsWith("материал/")) return null
  const course = slug.split("/")[1]
  const config = FLASHCARD_COURSES[course]

  // «Все … курса»: only the year this page belongs to (курс-N), if it is linked from one.
  const year = [...pagesByYear(allFiles).values()].find((pages) => pages.has(slug))
  const sum = config ? cardsIn(allFiles, course, year) : undefined
  const own = fileData.flashcards?.length ?? 0
  const total = sum?.definitions ?? 0
  const ownTheorems = fileData.theoremCards?.length ?? 0
  const theorems = sum?.theorems ?? 0
  const selfCheck = Boolean(fileData.hasFoldableTheorems)
  if (!total && !theorems && !selfCheck) return null

  return (
    <div
      class="study-tools"
      data-course={config?.key}
      data-course-title={config?.title}
      data-page={slug}
      data-pages={year && sum ? JSON.stringify(sum.pages) : undefined}
    >
      {own > 0 && (
        <button type="button" class="study-tools-deck" data-scope="page">
          Карточки параграфа <span class="study-tools-count">{own}</span>
        </button>
      )}
      {total > 0 && (
        <button type="button" class="study-tools-deck" data-scope="course">
          {own > 0 ? "Все определения курса" : "Карточки: определения курса"}{" "}
          <span class="study-tools-count">{total}</span>
        </button>
      )}
      {ownTheorems > 0 && config && (
        <button
          type="button"
          class="study-tools-deck study-tools-theorems"
          data-scope="page"
          data-deck={theoremDeckKey(config.key)}
        >
          Формулировки параграфа <span class="study-tools-count">{ownTheorems}</span>
        </button>
      )}
      {theorems > 0 && config && (
        <button
          type="button"
          class="study-tools-deck study-tools-theorems"
          data-scope="course"
          data-deck={theoremDeckKey(config.key)}
        >
          Все формулировки курса <span class="study-tools-count">{theorems}</span>
        </button>
      )}
      {total > 0 && config && (
        <span
          class="study-tools-progress"
          data-deck={config.key}
          data-label="Определения"
          aria-live="polite"
        ></span>
      )}
      {theorems > 0 && config && (
        <span
          class="study-tools-progress"
          data-deck={theoremDeckKey(config.key)}
          data-label="Теоремы"
          aria-live="polite"
        ></span>
      )}
      {selfCheck && (
        <button type="button" class="study-tools-check" aria-pressed="false">
          Скрыть формулировки теорем
        </button>
      )}
    </div>
  )
}
