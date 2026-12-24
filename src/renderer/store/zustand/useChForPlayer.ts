import type { ChapterWithQuestions } from 'shared/types/quiz'
import { create } from 'zustand'

type ChaptersForPlayerState = {
  chapters: ChapterWithQuestions[]
  ref: ChapterWithQuestions[]
  init: (questions: ChapterWithQuestions[]) => void
  markAnswerAsCorrectButResetOthers: (
    chapterId: number,
    questionId: number,
    answerId: number
  ) => void
  markCorrect: (
    chapterId: number,
    questionId: number,
    answerId: number
  ) => void
  markUncorrect: (
    chapterId: number,
    questionId: number,
    answerId: number
  ) => void
}

export const removeQuSize0 = (
  chs: ChapterWithQuestions[]
): ChapterWithQuestions[] => {
  return chs.map(ch => {
    const filteredQuestions = ch.questions.filter(q => q.answers.length > 0)
    return { ...ch, questions: filteredQuestions }
  })
}

export function resetCorrect(chapters: ChapterWithQuestions[]) {
  const resetedCh = chapters.map(ch => {
    const resetedQuestions = ch.questions.map(q => {
      const resetedAnswers = q.answers.map(a => ({ ...a, isCorrect: false }))
      return { ...q, answers: resetedAnswers }
    })
    return { ...ch, questions: resetedQuestions }
  })
  return resetedCh
}

// Change l'état d'une seule réponse, sans toucher aux autres
const setAnswer = (
  chapters: ChapterWithQuestions[],
  chapterId: number,
  questionId: number,
  answerId: number,
  isCorrect: boolean
): ChapterWithQuestions[] =>
  chapters.map(ch =>
    ch.id !== chapterId
      ? ch
      : {
          ...ch,
          questions: ch.questions.map(q =>
            q.id !== questionId
              ? q
              : {
                  ...q,
                  answers: q.answers.map(a =>
                    a.id === answerId ? { ...a, isCorrect } : a
                  ),
                }
          ),
        }
  )

export const useChForPlayer = create<ChaptersForPlayerState>()((set, get) => ({
  chapters: [],
  ref: [],

  init: (chQuestions: ChapterWithQuestions[]) => {
    const filteredQuestions = removeQuSize0(chQuestions)

    set({ ref: filteredQuestions })

    //
    const resetedCh = resetCorrect(filteredQuestions)

    set({ chapters: resetedCh })
  },

  markAnswerAsCorrectButResetOthers: (
    chapterId: number,
    questionId: number,
    answerId: number
  ) => {
    const chQuestions = get().chapters.map(ch => {
      if (ch.id === chapterId) {
        const updatedQuestions = ch.questions.map(q => {
          if (q.id === questionId) {
            const updatedAnswers = q.answers.map(a => ({
              ...a,
              isCorrect: a.id === answerId, // Set isCorrect to true for the selected answer, false for others
            }))
            return { ...q, answers: updatedAnswers }
          }
          return q
        })
        return { ...ch, questions: updatedQuestions }
      }
      return ch
    })
    set({ chapters: chQuestions })
  },

  markCorrect: (chapterId, questionId, answerId) => {
    set({
      chapters: setAnswer(get().chapters, chapterId, questionId, answerId, true),
    })
  },

  markUncorrect: (chapterId, questionId, answerId) => {
    set({
      chapters: setAnswer(get().chapters, chapterId, questionId, answerId, false),
    })
  },
}))
