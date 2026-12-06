import type { QuartzComponent } from "./types"
import { FLASHCARD_COURSES } from "../plugins/study-extras"

const totals = new WeakMap<object, Map<string, number>>()

/**
 * Study toolbar under the title: definition cards of this paragraph and of the whole course,
 * progress, and the self-check switch. The client script fills in progress and moves the bar
 * under the note's own heading.
 */
export const StudyTools: QuartzComponent = ({ fileData, allFiles }) => {
  const slug = fileData.slug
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
  const selfCheck = Boolean(fileData.hasStatements)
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
          Самопроверка
        </button>
      )}
    </div>
  )
}
