import type { QuartzComponent } from "./types"
import { FLASHCARD_COURSES } from "../plugins/study-extras"

const totals = new WeakMap<object, Map<string, number>>()

/**
 * Study toolbar under the title: definition cards of this paragraph and of the whole course,
 * progress, and the self-check switch. The client script fills in progress and moves the bar
 * under the note's own heading.
 */
const FULL_NAMES: Record<string, string> = {
  Матан: "Математический анализ",
  Линал: "Линейная алгебра",
}

/** Course page (курс-N): decks per discipline for the right column, exams for the left. */
const CourseTools: QuartzComponent = ({ fileData, allFiles }) => {
  const disciplines = new Map<string, { name: string; key?: string; total: number }>()
  for (const { slug } of fileData.studyLinks ?? []) {
    const hub = allFiles.find((f) => f.slug === slug)
    const folder = hub?.relativePath?.split("/")[1]
    const course = slug.split("/")[1]
    if (!folder || disciplines.has(course)) continue
    const config = FLASHCARD_COURSES[course]
    const total = allFiles
      .filter((f) => f.flashcardCourse === course)
      .reduce((sum, f) => sum + (f.flashcards?.length ?? 0), 0)
    disciplines.set(course, { name: FULL_NAMES[folder] ?? folder, key: config?.key, total })
  }
  if (!disciplines.size) return null
  const list = [...disciplines.values()]
  return (
    <div class="course-tools">
      <section class="course-decks">
        <h3>Карточки</h3>
        {list.map(({ name, key, total }) =>
          key && total ? (
            <button type="button" class="course-deck" data-course={key}>
              <span class="course-deck-name">{name}</span>
              <span class="course-deck-count">{total} определений</span>
              <span class="study-tools-progress course-deck-progress"></span>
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

  let perCourse = totals.get(allFiles)
  if (!perCourse) {
    perCourse = new Map()
    for (const file of allFiles) {
      if (!file.flashcardCourse) continue
      const count = file.flashcards?.length ?? 0
      perCourse.set(file.flashcardCourse, (perCourse.get(file.flashcardCourse) ?? 0) + count)
    }
    totals.set(allFiles, perCourse)
  }
  const own = fileData.flashcards?.length ?? 0
  const total = config ? (perCourse.get(course) ?? 0) : 0
  const selfCheck = Boolean(fileData.hasFoldableTheorems)
  if (!total && !selfCheck) return null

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
      {total > 0 && <span class="study-tools-progress" aria-live="polite"></span>}
      {selfCheck && (
        <button type="button" class="study-tools-check" aria-pressed="false">
          Скрыть формулировки теорем
        </button>
      )}
    </div>
  )
}
