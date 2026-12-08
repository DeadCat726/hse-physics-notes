import type { QuartzEmitterPlugin } from "./types"
import type { ProcessedContent } from "./vfile"
import type { FullSlug } from "../util/path"
import type { BuildCtx } from "../util/ctx"
import { write } from "./emitters/helpers"
import { FLASHCARD_COURSES, theoremDeckKey, type Flashcard } from "./study-extras"

export type FlashcardDeck = {
  course: string
  title: string
  /** definition: «Показать определение»; theorem: «Показать формулировку». */
  kind: "definition" | "theorem"
  pages: { slug: string; title: string; paragraph?: string; cards: Flashcard[] }[]
}

const byParagraph = (a?: string, b?: string) =>
  (a ?? "").localeCompare(b ?? "", "ru", { numeric: true })

/** Two JSON decks per course: `flashcards/<key>.json` and `flashcards/<key>-theorems.json`. */
async function* emitDecks(ctx: BuildCtx, content: ProcessedContent[]) {
  const decks = new Map<string, FlashcardDeck>()
  const add = (
    key: string,
    title: string,
    kind: FlashcardDeck["kind"],
    page: FlashcardDeck["pages"][number],
  ) => {
    let deck = decks.get(key)
    if (!deck) {
      deck = { course: key, title, kind, pages: [] }
      decks.set(key, deck)
    }
    deck.pages.push(page)
  }
  for (const [, file] of content) {
    const { flashcards, theoremCards, flashcardCourse, slug } = file.data
    if (!flashcardCourse || !slug) continue
    const config = FLASHCARD_COURSES[flashcardCourse]
    if (!config) continue
    const page = {
      slug,
      title: String(file.data.frontmatter?.title ?? slug),
      ...(file.data.paragraphNumber ? { paragraph: file.data.paragraphNumber } : {}),
    }
    if (flashcards?.length)
      add(config.key, config.title, "definition", { ...page, cards: flashcards })
    if (theoremCards?.length)
      add(theoremDeckKey(config.key), config.title, "theorem", { ...page, cards: theoremCards })
  }
  for (const deck of decks.values()) {
    deck.pages.sort(
      (a, b) => byParagraph(a.paragraph, b.paragraph) || byParagraph(a.title, b.title),
    )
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
