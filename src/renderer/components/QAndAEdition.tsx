import { useEffect, useMemo, useState } from 'react'
import { Button, Flex, RadioGroup, Text } from '@radix-ui/themes'

import EditableAnswer, {
  type AnswerLetter,
} from 'renderer/components/EditableAnswer'
import EditableQuestion from 'renderer/components/EditableQuestion'
import ProgressLine from 'renderer/components/Progress/ProgressLine'
import Creator from './Creator'
import { useGroupsData } from 'renderer/store/zustand/useGroupsData'
import type { ChapterWithQuestions } from 'shared/types/quiz'
import { useNavigate } from 'react-router-dom'
import { useGroupCardChapters } from 'renderer/hooks/useGroupCardChapters'

const LETTERS: AnswerLetter[] = ['A', 'B', 'C', 'D', 'E', 'F']

export default function QAndAEdition({
  chapters,
  chapterStep,
  incrementChapterStep,
  decrementChapterStep,
}: {
  chapters: ChapterWithQuestions[]
  chapterStep: number
  incrementChapterStep: () => void
  decrementChapterStep: () => void
}) {
  const { groupId, cardId } = useGroupCardChapters()

  const navigate = useNavigate()

  const [questionStep, setQuestionStepStep] = useState(1)

  const [multiSelection, setMultiSelection] = useState(
    chapters[chapterStep - 1]?.questions[questionStep - 1]?.answers.length >= 2 || false
  )

  const addQuestion = useGroupsData(s => s.addQuestion)
  const updateQuestion = useGroupsData(s => s.updateQuestion)
  const deleteQuestion = useGroupsData(s => s.deleteQuestion)
  const addAnswer = useGroupsData(s => s.addAnswer)
  const updateAnswer = useGroupsData(s => s.updateAnswer)
  const markCorrectButResetOthers = useGroupsData(s => s.markCorrectButResetOthers)
  const markCorrect= useGroupsData(s => s.markCorrect)
  const markUncorrect = useGroupsData(s => s.markUncorrect)

  const totalQuestions = chapters[chapterStep - 1]?.questions.length || 0
  const question = chapters[chapterStep - 1]?.questions[questionStep - 1]

  const incrementQuestionStep = () => {
    if (questionStep < totalQuestions) {
      setQuestionStepStep(questionStep + 1)
    } else if (chapterStep < chapters.length) {
      incrementChapterStep()
      setQuestionStepStep(1)
    }
  }

  const decrementQuestionStep = () => {
    if (questionStep > 1) {
      setQuestionStepStep(questionStep - 1)
    } else if (chapterStep > 1) {
      decrementChapterStep()
      const prevChapterQuestions =
        chapters[chapterStep - 2]?.questions.length || 0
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

  const enableMultiChoice = (value: 'multiple' | 'single') => {
    setMultiSelection(value === 'multiple')
  }

  const totalQuestionsForAllChapters = chapters.reduce((accumulator, ch) => {
    return accumulator + ch.questions.length
  }, 0)

  const totalQuestionsRealised = useMemo(() => {
    return (
      chapters
        .slice(0, chapterStep - 1)
        .reduce((acc, ch) => acc + ch.questions.length, 0) +
      (questionStep - 1)
    )
  }, [chapterStep, questionStep])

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

  // Aucune question : seul le champ de création est affiché
  if (!question) {
    return (
      <Flex align="center" direction="column" gap="3">
        <Text>Question non trouvée.</Text>
        <Creator
          create={text => addQuestion(chapters[chapterStep - 1].id, text)}
          placeholder="Première question"
        />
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
            updateQuestion(chapters[chapterStep - 1].id, question.id, {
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
              questionStep === totalQuestions && chapterStep === chapters.length
            }
            onClick={() => incrementQuestionStep()}
            variant="soft"
          >
            →
          </Button>
        </Flex>

        <Creator
          create={text => addQuestion(chapters[chapterStep - 1].id, text)}
          placeholder="Nouvelle question"
        />

        <Button
          color="red"
          onClick={() => {
            const actualQuestionId =
              chapters[chapterStep - 1].questions[questionStep - 1].id
            deleteQuestion(actualQuestionId)
            /* check if the questions remaining is one or more.
              If not, redirect to chapters
            */
            if (chapters[chapterStep - 1].questions.length === 0) {
              navigate(`/groups/${groupId}/cards/${cardId}/chapters`)
            }
            /** Change the actual question showed if the deleted
             * one was last or first */
            if (questionStep === chapters[chapterStep - 1].questions.length) {
              decrementQuestionStep()
            } else if (questionStep === 1) {
              incrementQuestionStep()
            }
          }}
          style={{
            color: 'white',
          }}
        >
          Supprimer
        </Button>

        <RadioGroup.Root
          onValueChange={enableMultiChoice}
          value={multiSelection ? 'multiple' : 'single'}
        >
          <RadioGroup.Item value="single">Choix unique</RadioGroup.Item>
          <RadioGroup.Item value="multiple">Choix multiple</RadioGroup.Item>
        </RadioGroup.Root>
      </Flex>

      {/* ─── Colonne réponses ─── */}
      <Flex direction="column" gap="7" width="45vw">
        <Flex direction="column" gap="2" width="100%">
          {question.answers.map((a, i) => (
            <EditableAnswer
              answerField={LETTERS[i]}
              key={a.id}
              onSave={text =>
                updateAnswer(chapters[chapterStep - 1].id, question.id, a.id, {
                  answer: text,
                })
              }
              onSelect={() => {
                const chapterId = chapters[chapterStep - 1].id
                if (!multiSelection) {
                    markCorrectButResetOthers(chapterId, question.id, a.id)
                  } else if (a.isCorrect) {
                    markUncorrect(chapterId, question.id, a.id)
                  } else {
                    markCorrect(chapterId, question.id, a.id)
                  }
              }}
              selected={a.isCorrect}
              value={a.answer}
            />
          ))}

          {question.answers.length < LETTERS.length && (
            <Creator
              create={text =>
                addAnswer(chapters[chapterStep - 1].id, question.id, text)
              }
              placeholder="Another Response"
            />
          )}
        </Flex>

        <EditableAnswer
          answerField="why"
          key={`why-${question.id}`}
          onSave={text =>
            updateQuestion(chapters[chapterStep - 1].id, question.id, {
              why: text,
            })
          }
          value={question.why ?? ''}
        />
      </Flex>
    </Flex>
  )
}
