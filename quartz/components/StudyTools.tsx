import type { QuartzComponent } from "./types"
import { FLASHCARD_COURSES, theoremDeckKey } from "../plugins/study-extras"

const totals = new WeakMap<object, Map<string, { definitions: number; theorems: number }>>()

/** Cards per discipline: definitions and theorem statements. */
function courseTotals(
  allFiles: { flashcardCourse?: string; flashcards?: unknown[]; theoremCards?: unknown[] }[],
) {
  let perCourse = totals.get(allFiles)
  if (!perCourse) {
    perCourse = new Map()
    for (const file of allFiles) {
      if (!file.flashcardCourse) continue
      const sum = perCourse.get(file.flashcardCourse) ?? { definitions: 0, theorems: 0 }
      sum.definitions += file.flashcards?.length ?? 0
      sum.theorems += file.theoremCards?.length ?? 0
      perCourse.set(file.flashcardCourse, sum)
    }
    totals.set(allFiles, perCourse)
  }
  return perCourse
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
    { name: string; key?: string; total: number; theorems: number }
  >()
  const perCourse = courseTotals(allFiles)
  for (const { slug } of fileData.studyLinks ?? []) {
    const hub = allFiles.find((f) => f.slug === slug)
    const folder = hub?.relativePath?.split("/")[1]
    const course = slug.split("/")[1]
    if (!folder || disciplines.has(course)) continue
    const config = FLASHCARD_COURSES[course]
    const sum = perCourse.get(course)
    disciplines.set(course, {
      name: FULL_NAMES[folder] ?? folder,
      key: config?.key,
      total: sum?.definitions ?? 0,
      theorems: sum?.theorems ?? 0,
    })
  }
  if (!disciplines.size) return null
  const list = [...disciplines.values()]
  return (
    <div class="course-tools">
      <section class="course-decks">
        <h3>Карточки</h3>
        {list.map(({ name, key, total, theorems }) =>
          key && total ? (
            <button
              type="button"
              class="course-deck"
              data-course={key}
              data-theorems={theorems > 0 ? theoremDeckKey(key) : undefined}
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

  const sum = config ? courseTotals(allFiles).get(course) : undefined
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
      {total > 0 && <span class="study-tools-progress" aria-live="polite"></span>}
      {selfCheck && (
        <button type="button" class="study-tools-check" aria-pressed="false">
          Скрыть формулировки теорем
        </button>
      )}
    </div>
  )
}
