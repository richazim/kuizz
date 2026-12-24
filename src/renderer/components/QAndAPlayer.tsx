import { useEffect, useState } from 'react'
import { Button, Flex, Text } from '@radix-ui/themes'

import EditableAnswer, {
  type AnswerLetter,
} from 'renderer/components/EditableAnswer'
import EditableQuestion from 'renderer/components/EditableQuestion'
import ProgressLine from 'renderer/components/Progress/ProgressLine'
import { useShuffledAnswers } from 'renderer/hooks/useSchuffleAnswers'
import { useChForPlayer } from 'renderer/store/zustand/useChForPlayer'
import { useGroupsData } from 'renderer/store/zustand/useGroupsData'
import type { ChapterWithQuestions } from 'shared/types/quiz'
import QuizResult from './QuizResult'

const LETTERS: AnswerLetter[] = ['A', 'B', 'C', 'D', 'E', 'F']

const SHUFFLE_RESPONSES = false

export default function QAndAPlayer({
  selectedChapters,
  chapterStep,
  incrementChapterStep,
  decrementChapterStep,
}: {
  selectedChapters: ChapterWithQuestions[]
  chapterStep: number
  incrementChapterStep: () => void
  decrementChapterStep: () => void
}) {
  const [questionStep, setQuestionStep] = useState(1)
  const [isQuizCompleted, setIsQuizCompleted] = useState(false)

  const updateQuestion = useGroupsData(s => s.updateQuestion)
  const updateAnswer = useGroupsData(s => s.updateAnswer)

  const markAnswerAsCorrectButResetOthers = useChForPlayer(
    s => s.markAnswerAsCorrectButResetOthers
  )
  const markCorrect = useChForPlayer(s => s.markCorrect)
  const markUncorrect = useChForPlayer(s => s.markUncorrect)

  const playedChapters = useChForPlayer(s => s.chapters) // choix du joueur
  const answerKey = useChForPlayer(s => s.ref) // corrigé

  const chapter = playedChapters[chapterStep - 1]
  const question = chapter?.questions[questionStep - 1]
  const totalQuestions = chapter?.questions.length ?? 0

  const isMultiSelection =
    (answerKey[chapterStep - 1]?.questions[questionStep - 1]?.answers.filter(
      a => a.isCorrect
    ).length ?? 0) > 1

  const isLastQuestion =
    chapterStep === playedChapters.length && questionStep === totalQuestions

  // Progression
  const totalForAllChapters = playedChapters.reduce(
    (acc, ch) => acc + ch.questions.length,
    0
  )
  const totalDone =
    playedChapters
      .slice(0, chapterStep - 1)
      .reduce((acc, ch) => acc + ch.questions.length, 0) +
    (questionStep - 1)
  const percent =
    totalForAllChapters === 0
      ? 0
      : Math.round((totalDone / totalForAllChapters) * 100)

  const shuffledAnswers = useShuffledAnswers(question?.answers ?? [])
  const answersToShow = SHUFFLE_RESPONSES
    ? shuffledAnswers
    : (question?.answers ?? [])

  const incrementQuestionStep = () => {
    if (questionStep < totalQuestions) {
      setQuestionStep(questionStep + 1)
    } else if (chapterStep < playedChapters.length) {
      incrementChapterStep()
      setQuestionStep(1)
    } else {
      setIsQuizCompleted(true)
    }
  }

  const decrementQuestionStep = () => {
    if (questionStep > 1) {
      setQuestionStep(questionStep - 1)
    } else if (chapterStep > 1) {
      decrementChapterStep()
      setQuestionStep(playedChapters[chapterStep - 2]?.questions.length || 1)
    }
  }

  const handleSelect = (answerId: number, isSelected: boolean) => {
    if (!chapter || !question) return

    if (!isMultiSelection) {
      markAnswerAsCorrectButResetOthers(chapter.id, question.id, answerId)
      incrementQuestionStep()
      return
    }

    const toggle = isSelected ? markUncorrect : markCorrect
    toggle(chapter.id, question.id, answerId)
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isQuizCompleted || !question) return

      const target = e.target as HTMLElement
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
  }, [isQuizCompleted, question, incrementQuestionStep, decrementQuestionStep])

  if (isQuizCompleted) {
    return <QuizResult />
  }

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
            onClick={decrementQuestionStep}
            variant="soft"
          >
            ←
          </Button>
          <Text>
            Question {questionStep}/{totalQuestions}
          </Text>
          <Button
            disabled={isLastQuestion}
            onClick={incrementQuestionStep}
            variant="soft"
          >
            →
          </Button>
        </Flex>

        {isMultiSelection && isLastQuestion && (
          <Button onClick={() => setIsQuizCompleted(true)}>Terminer</Button>
        )}
      </Flex>

      {/* ─── Colonne réponses ─── */}
      <Flex direction="column" gap="2" width="45vw">
        {answersToShow.map((a, i) => (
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
            onSelect={() => handleSelect(a.id, a.isCorrect)}
            selected={a.isCorrect}
            value={a.answer}
          />
        ))}
      </Flex>
    </Flex>
  )
}