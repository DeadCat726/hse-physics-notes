import { Explorer } from "@quartz-community/explorer"
import { StudyBreadcrumbs } from "./quartz/components/StudyBreadcrumbs"
import MobileOnly from "./quartz/components/MobileOnly"
import { StudyTools } from "./quartz/components/StudyTools"
import { StudyPager } from "./quartz/components/StudyPager"
import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import { StudyMaterial } from "./quartz/plugins/study-material"
import { FlashcardDecks } from "./quartz/plugins/flashcard-decks"

const StudyExplorer = Explorer({
  title: "Дисциплины",
  rootFolder: "Материал",
  sortFn: (a, b) => {
    if (a.isFolder !== b.isFolder) return a.isFolder ? -1 : 1
    const first = Number(a.data?.ticketNumber ?? a.data?.studyOrder ?? Number.MAX_SAFE_INTEGER)
    const second = Number(b.data?.ticketNumber ?? b.data?.studyOrder ?? Number.MAX_SAFE_INTEGER)
    return (
      first - second ||
      String(a.data?.paragraphNumber ?? a.displayName ?? "").localeCompare(
        String(b.data?.paragraphNumber ?? b.displayName ?? ""),
        "ru",
        { numeric: true },
      )
    )
  },
  mapFn: (node) => {
    const number = node.data?.ticketNumber
    if (
      !node.isFolder &&
      typeof number === "number" &&
      !/^(?:\d+[.)]|(?:АМ )?Билет \d)/i.test(node.displayName ?? "")
    ) {
      node.displayName = number + ". " + (node.displayName ?? "")
    }
    const paragraph = node.data?.paragraphNumber
    if (
      !node.isFolder &&
      !number &&
      typeof paragraph === "string" &&
      !/^§/.test(node.displayName ?? "")
    ) {
      node.displayName = "§" + paragraph + " " + (node.displayName ?? "")
    }
    return node
  },
})

const config = await loadQuartzConfig()
config.plugins.transformers.push(StudyMaterial)
config.plugins.emitters.push(FlashcardDecks())
export default config

const defaultLayout = await loadQuartzLayout()
export const layout = await loadQuartzLayout({
  defaults: {
    beforeBody: [StudyBreadcrumbs, ...(defaultLayout.defaults.beforeBody ?? []), StudyTools],
    left: [...(defaultLayout.defaults.left ?? []), MobileOnly(StudyExplorer)],
    afterBody: [...(defaultLayout.defaults.afterBody ?? []), StudyPager],
  },
})
