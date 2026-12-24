import { useEffect, useMemo, useState } from 'react'
import { Button, Flex, Text } from '@radix-ui/themes'

import EditableAnswer, {
  type AnswerLetter,
} from 'renderer/components/EditableAnswer'
import EditableQuestion from 'renderer/components/EditableQuestion'
import ProgressLine from 'renderer/components/Progress/ProgressLine'
import { useGroupsData } from 'renderer/store/zustand/useGroupsData'
import type { ChapterWithQuestions } from 'shared/types/quiz'
import QuizResult from './QuizResult'
import { useChForPlayer } from 'renderer/store/zustand/useChForPlayer'
import { useShuffledAnswers } from 'renderer/hooks/useSchuffleAnswers'

const LETTERS: AnswerLetter[] = ['A', 'B', 'C', 'D', 'E', 'F']

const SCHUFFLE_RESPONSES = true

export default function QAndAPlayer({
  selectedChapters,
  chapterStep,
  incrementChapterStep,
  decrementChapterStep,
}: {
  selectedChapters: ChapterWithQuestions[] // This one is the truth.
  chapterStep: number
  incrementChapterStep: () => void
  decrementChapterStep: () => void
}) {
  const [questionStep, setQuestionStepStep] = useState(1)

  const updateQuestion = useGroupsData(s => s.updateQuestion) // Must rename useGroupsData useGroupsDatabase
  const updateAnswer = useGroupsData(s => s.updateAnswer)

  const markAsCorrect = useChForPlayer(s => s.markAnswerAsCorrect)

  // Reseted chapters. This on is the one the user will play.
  const resetedChapters = useChForPlayer(s => s.chapters)

  const [multiSelection, setMultiSelection] = useState(
    resetedChapters[chapterStep - 1].questions[questionStep - 1].answers.length >= 2
  )

  const [isQuizCompleted, setIsQuizCompleted] = useState(false)

  const totalQuestions = resetedChapters[chapterStep - 1]?.questions.length || 0

  const question = resetedChapters[chapterStep - 1]?.questions[questionStep - 1]

  const totalQuestionsForAllChapters = resetedChapters.reduce(
    (accumulator, ch) => {
      return accumulator + ch.questions.length
    },
    0
  )

  const totalQuestionsRealised = useMemo(() => {
    return (
      resetedChapters
        .slice(0, chapterStep - 1)
        .reduce((acc, ch) => acc + ch.questions.length, 0) +
      (questionStep - 1)
    )
  }, [questionStep, chapterStep])

  /*
   -- Objectif: calcul du pourcentage de question parcouru.
   -- totalQuestions est le nombre de questions de chaque chapitre.
   -- totalQuestionsForAllChapters est le nombre total des questions de tous les chapitres
   -- totalQuestionsRealised est le nombre total de questions passées

   Le pourcentage est donc:
  */
  const percent = useMemo(() => {
    return totalQuestionsForAllChapters === 0
      ? 0
      : Math.round(
          (totalQuestionsRealised / totalQuestionsForAllChapters) * 100
        )
  }, [totalQuestionsRealised])

  const incrementQuestionStep = () => {
    if (questionStep < totalQuestions) {
      setQuestionStepStep(questionStep + 1)
    } else if (chapterStep < resetedChapters.length) {
      incrementChapterStep()
      setQuestionStepStep(1)
    } else if (
      chapterStep === resetedChapters.length &&
      questionStep === totalQuestions
    ) {
      // generateChQuestionsWithIncorrectUserAnswer()
      setIsQuizCompleted(true)
    }
  }

  const decrementQuestionStep = () => {
    if (questionStep > 1) {
      setQuestionStepStep(questionStep - 1)
    } else if (chapterStep > 1) {
      decrementChapterStep()
      const prevChapterQuestions =
        resetedChapters[chapterStep - 2]?.questions.length || 0
      setQuestionStepStep(prevChapterQuestions)
    }
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      // laisser les flèches déplacer le curseur pendant la saisie
      if (target.closest('input, textarea, [contenteditable="true"]')) return

      if (e.key === 'ArrowRight') {
        e.preventDefault()
        incrementQuestionStep()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        decrementQuestionStep()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [incrementQuestionStep, decrementQuestionStep])

  const responsesToShows = useShuffledAnswers(question.answers)
  const responsesToShows2 = SCHUFFLE_RESPONSES ? responsesToShows : question.answers

  if (isQuizCompleted) {
    return <QuizResult />
  }

  // Aucune question : seul le champ de création est affiché
  if (!question) {
    return (
      <Flex align="center" direction="column" gap="3">
        <Text>Question non trouvée.</Text>
        <Button>Go to edit mode to add questions</Button>
      </Flex>
    )
  }

  return (
    <Flex direction="row" gap="9" justify="center">
      {/* ─── Colonne question ─── */}
      <Flex direction="column" gap="2" style={{ width: '35vw' }}>
        <ProgressLine progress={percent} />

        <EditableQuestion
          key={question.id}
          onSave={text =>
            updateQuestion(selectedChapters[chapterStep - 1].id, question.id, {
              question: text,
            })
          }
          value={question.question}
        />

        <Flex align="center" justify="between">
          <Button
            disabled={questionStep === 1 && chapterStep === 1}
            onClick={() => decrementQuestionStep()}
            variant="soft"
          >
            ←
          </Button>
          <Text>
            Question {questionStep}/{totalQuestions}
          </Text>
          <Button
            disabled={
              questionStep === totalQuestions &&
              chapterStep === resetedChapters.length
            }
            onClick={() => incrementQuestionStep()}
            variant="soft"
          >
            →
          </Button>
        </Flex>
      </Flex>

      {/* ─── Colonne réponses ─── */}
      <Flex direction="column" gap="7" width="45vw">
        <Flex direction="column" gap="2" width="100%">
          {responsesToShows2.map((a, i) => (
            <EditableAnswer
              answerField={LETTERS[i]}
              key={a.id}
              onSave={text =>
                updateAnswer(
                  selectedChapters[chapterStep - 1].id,
                  question.id,
                  a.id,
                  { answer: text }
                )
              }
              onSelect={() => {
                markAsCorrect(
                  resetedChapters[chapterStep - 1].id,
                  question.id,
                  a.id
                )
                incrementQuestionStep()
              }}
              selected={a.isCorrect}
              value={a.answer}
            />
          ))}
        </Flex>
      </Flex>
    </Flex>
  )
}
