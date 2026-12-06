import type { QuartzEmitterPlugin } from "./types"
import type { ProcessedContent } from "./vfile"
import type { FullSlug } from "../util/path"
import type { BuildCtx } from "../util/ctx"
import { write } from "./emitters/helpers"
import { FLASHCARD_COURSES, type Flashcard } from "./study-extras"

export type FlashcardDeck = {
  course: string
  title: string
  pages: { slug: string; title: string; paragraph?: string; cards: Flashcard[] }[]
}

const byParagraph = (a?: string, b?: string) =>
  (a ?? "").localeCompare(b ?? "", "ru", { numeric: true })

/** One JSON deck per course: `flashcards/<key>.json`. */
async function* emitDecks(ctx: BuildCtx, content: ProcessedContent[]) {
  const decks = new Map<string, FlashcardDeck>()
  for (const [, file] of content) {
    const { flashcards, flashcardCourse, slug } = file.data
    if (!flashcards?.length || !flashcardCourse || !slug) continue
    const config = FLASHCARD_COURSES[flashcardCourse]
    if (!config) continue
    let deck = decks.get(config.key)
    if (!deck) {
      deck = { course: config.key, title: config.title, pages: [] }
      decks.set(config.key, deck)
    }
    deck.pages.push({
      slug,
      title: String(file.data.frontmatter?.title ?? slug),
      ...(file.data.paragraphNumber ? { paragraph: file.data.paragraphNumber } : {}),
      cards: flashcards,
    })
  }
  for (const deck of decks.values()) {
    deck.pages.sort((a, b) => byParagraph(a.paragraph, b.paragraph))
    yield write({
      ctx,
      slug: `flashcards/${deck.course}` as FullSlug,
      ext: ".json",
      content: JSON.stringify(deck),
    })
  }
}

export const FlashcardDecks: QuartzEmitterPlugin = () => ({
  name: "FlashcardDecks",
  emit: (ctx, content) => emitDecks(ctx, content),
  partialEmit: (ctx, content) => emitDecks(ctx, content),
})
