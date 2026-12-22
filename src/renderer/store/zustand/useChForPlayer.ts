import type { ChapterWithQuestions } from "shared/types/quiz"
import { create } from "zustand"

type ChaptersForPlayerState = {
  chapters: ChapterWithQuestions[]
  ref: ChapterWithQuestions[]

  init: (questions: ChapterWithQuestions[]) => void
  markAnswerAsCorrect: (chapterId: number, questionId: number, answerId: number) => void
}

export const removeQuSize0 = (chs: ChapterWithQuestions[]): ChapterWithQuestions[] => {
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
  return resetedCh;
}

export const useChForPlayer = create<ChaptersForPlayerState>() ((set, get) => ({
  chapters: [],
  ref: [],

  init: (chQuestions: ChapterWithQuestions[]) => {
    // Remove empty chapters and empty questions
    // const filteredChapters = chQuestions.filter(ch => ch.questions.length > 0)

    const filteredQuestions = removeQuSize0(chQuestions);

    set({ ref: filteredQuestions })

    // const shuffledCh = filteredQuestions.map(ch => {
    //   /* ch est donc une chapitre.
    //   Récupérons ses questtions.
    //   Pour chaque question,
    //   Récupérons ses réponses.
    //     Melangeons les réponses.
    //     Réinitialisons isCorrect à false pour toutes les réponses, y compris la bonne réponse.
    //   Retournons les réponses à la question.
    //   Retournons les questions à la chapitre.
    //   */
    //   // On va mélanger les reponses de tous les questions du chapitre
    //   const shuffledQuestions = ch.questions.map(q => {
    //     const shuffledAnswers = [...q.answers].sort(() => Math.random() - 0.5) // Mélange les réponses
    //     // On va aussi s'assurer que toutes les réponses ont isCorrect à false, y compris la bonne réponse. On mettra à true la réponse sélectionnée par l'utilisateur lorsqu'il la choisira.

    //     return { ...q, answers: shuffledAnswers }
    //   })
    //   return { ...ch, questions: shuffledQuestions }
    // })
    const resetedCh = resetCorrect(filteredQuestions)

    set({ chapters: resetedCh });
    },
    // const newQuestions = chQuestions.map(q => {
    //   const shuffledAnswers = [...q.answers].sort(() => Math.random() - 0.5) // Mélange les réponses
    //   // every response must have isCorrect set false including the correct one. We will set to true the selected one when the user selects it
    //   const resetAnswers = shuffledAnswers.map(a => ({ ...a, isCorrect: false }))
    //   return { ...q, answers: resetAnswers }
    // });
    // set({ chQuestionsWithUserAnswer: newQuestions });
  // },
  markAnswerAsCorrect: (chapterId: number, questionId: number, answerId: number) => {
    const chQuestions = get().chapters.map(ch => {
      if (ch.id === chapterId) {
        const updatedQuestions = ch.questions.map(q => {
          if (q.id === questionId) {
            const updatedAnswers = q.answers.map(a => ({
              ...a,
              isCorrect: a.id === answerId // Set isCorrect to true for the selected answer, false for others
            }));
            return { ...q, answers: updatedAnswers };
          }
          return q;
        });
        return { ...ch, questions: updatedQuestions };
      }
      return ch;
    });
    // const questions = get().chQuestionsWithCorrectAnswer.map(q => {
    //   if (q.id === questionId) {
    //     const updatedAnswers = q.answers.map(a => ({
    //       ...a,
    //       isCorrect: a.id === answerId // Set isCorrect to true for the selected answer, false for others
    //     }));
    //     return { ...q, answers: updatedAnswers };
    //   }
    //   return q;
    // });
    set({ chapters: chQuestions });
  },

}))
