// renderer/hooks/custom/useCardChapterQuestions.ts
import { useEffect, useMemo } from 'react'
import { useGroupCardChapters } from './useGroupCardChapters'
import { useParams, useSearchParams } from 'react-router-dom'
import { useChForPlayer } from 'renderer/store/zustand/useChForPlayer'

export function useCardChapterQuestions() {
  const base = useGroupCardChapters()
  const { card } = base
  const { chapterId, chapterIdMax } = useParams()
  const [searchParams] = useSearchParams()
  const chapterIndex = Number(chapterId) ?? null;
  const chapterMaxIndex = Number(chapterIdMax) ?? null;
  const playParam = Number(searchParams.get('play')) ?? 0; // Quiz will be in play mode if true, otherwise in edit mode

  const init = useChForPlayer(s => s.init)

  const chapters = card?.chapters ?? [];

  const selectedChapters = useMemo(() => {
    if (chapterIndex === null) {
      return []
    }
    if(!chapterMaxIndex && chapterIndex !== null) {
      const found = chapters.find((c) => c.id === chapterIndex)
      return found ? [found] : []
    }
    return chapters.filter((c) => c.id >= chapterIndex && c.id <= chapterMaxIndex)
  }, [chapters, chapterIndex, chapterMaxIndex, playParam])

  useEffect(() => {
    init(selectedChapters)
    // console.log("Selected chapters", selectedChapters)
  }, [init, selectedChapters, chapterId, chapterIdMax])


  // Référence stable : `?? []` créerait un tableau neuf à chaque rendu
  // const questions = useMemo(() => chapter?.questions ?? [], [chapter])

  // const choosenChaptersQuestions = useMemo(() => {
  //   return chosenChapters.flatMap((chapter) => chapter.questions)
  // }, [chosenChapters])

  return {
    ...base,                 // groupId, cardId, isValid, isLoaded, card
    chapterIndex,
    chapterMaxIndex,
    playParam,
    selectedChapters,
    // questions: choosenChaptersQuestions,               // QuestionWithAnswers[] triées par position
    // questionCount: questions.length,
  }
}
