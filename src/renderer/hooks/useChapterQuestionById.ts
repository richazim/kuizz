import { useMemo } from "react"
import { useGroupCardChapters } from "./useGroupCardChapters"

export function useChapterQuestionsById(chapterId: number) {
  const base = useGroupCardChapters()
  const chapter = base.chapters.find((ch) => ch.id === chapterId)
  const questions = useMemo(() => chapter?.questions ?? [], [chapter])

  return {
    ...base,
    chapter,
    questions,
    questionCount: questions.length
   }
}
