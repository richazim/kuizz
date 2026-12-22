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
import { Progress } from 'radix-ui';

const LETTERS: AnswerLetter[] = ['A', 'B', 'C', 'D', 'E', 'F']

export default function QAndAPlayer({
  selectedChapters,
  chapterStep,
  incrementChapterStep,
  decrementChapterStep
}: {
  selectedChapters: ChapterWithQuestions[]
  chapterStep: number
  incrementChapterStep: () => void
  decrementChapterStep: () => void
}) {
  const [questionStep, setQuestionStepStep] = useState(1)

  // const addQuestion = useGroupsData(s => s.addQuestion)
  const updateQuestion = useGroupsData(s => s.updateQuestion) // Must rename useGroupsData useGroupsDatabase
  // const addAnswer = useGroupsData(s => s.addAnswer)
  const updateAnswer = useGroupsData(s => s.updateAnswer)
  // const markCorrect = useGroupsData(s => s.markCorrect)

  const markAsCorrect = useChForPlayer(s=>s.markAnswerAsCorrect)
  const resetedChapters = useChForPlayer(s=>s.chapters);

  // const initialiseQuestions = usePlayerQuiz(s => s.init)
  // chapter devient maintenant chapterQuestionsWithUserAnswer
  // const chapterQuestionsWithUserAnswer = usePlayerQuiz(s => s.chQuestionsWithUserAnswer)
  // const markAnswerAsCorrect = usePlayerQuiz(s => s.markAnswerAsCorrect)
  // const generateChQuestionsWithIncorrectUserAnswer = usePlayerQuiz(s => s.generateChQuestionsWithIncorrectUserAnswer)
  // const chQuestionsWithIncorrectUserAnswer = usePlayerQuiz(s => s.chQuestionsWithIncorrectUserAnswer)
  const [isQuizCompleted, setIsQuizCompleted] = useState(false)

  // const isQuizCompleted = chapterStep === chapters.length && questionStep === (chapterQuestionsWithUserAnswer[chapterStep - 1]?.questions.length)
  // console.log("is quiz completed", isQuizCompleted, "chapterStep", chapterStep, "chapters.length", chapters.length, "questionStep", questionStep, "totalQuestions", chapterQuestionsWithUserAnswer[chapterStep - 1]?.questions.length)

  // useEffect(() => {
  //   initialiseQuestions(selectedChapters)
  // }, [selectedChapters])

  const totalQuestions = resetedChapters[chapterStep - 1]?.questions.length || 0
  // const actualQuestionStep = Math.min(questionStep, Math.max(totalQuestions, 1))
  const question = resetedChapters[chapterStep - 1]?.questions[questionStep - 1]

  const totalQuestionsForAllChapters = resetedChapters.reduce((accumulator, ch) => {
    return accumulator + ch.questions.length
  }, 0)

  const totalQuestionsRealised = useMemo(() => {
    return resetedChapters
      .slice(0, chapterStep - 1)
      .reduce((acc, ch) => acc + ch.questions.length, 0) + (questionStep - 1)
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
     : Math.round((totalQuestionsRealised / totalQuestionsForAllChapters) * 100)
 }, [totalQuestionsRealised])

  const incrementQuestionStep = () => {
    if (questionStep < totalQuestions) {
      setQuestionStepStep(questionStep + 1)
    } else if (chapterStep < resetedChapters.length) {
      incrementChapterStep()
      setQuestionStepStep(1)
    } else if (chapterStep === resetedChapters.length && questionStep === totalQuestions) {
      // generateChQuestionsWithIncorrectUserAnswer()
      setIsQuizCompleted(true)
    }
  }

  const decrementQuestionStep = () => {
    if (questionStep > 1) {
      setQuestionStepStep(questionStep - 1)
    } else if (chapterStep > 1) {
      decrementChapterStep()
      const prevChapterQuestions = resetedChapters[chapterStep - 2]?.questions.length || 0
      setQuestionStepStep(prevChapterQuestions)
    }
  }

  if(isQuizCompleted) {
    return <QuizResult />
  }

  // Aucune question : seul le champ de création est affiché
  if (!question) {
    return (
      <Flex align="center" direction="column" gap="3">
        <Text>Question non trouvée.</Text>
        <Button>
          Go to edit mode to add questions
        </Button>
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
            updateQuestion(selectedChapters[chapterStep - 1].id, question.id, { question: text })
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
            disabled={questionStep === totalQuestions && chapterStep === resetedChapters.length}
            onClick={() =>incrementQuestionStep()}
            variant="soft"
          >
            →
          </Button>
        </Flex>

        {/* <Creator
          create={text => addQuestion(chapters[chapterStep - 1].id, text)}
          placeholder="Nouvelle question"
        /> */}
      </Flex>

      {/* ─── Colonne réponses ─── */}
      <Flex
        direction="column"
        gap="7"
        width="45vw"
      >
        <Flex direction="column" gap="2" width="100%">
          {question.answers.map((a, i) => (
            <EditableAnswer
              answerField={LETTERS[i]}
              key={a.id}
              onSave={text =>
                updateAnswer(selectedChapters[chapterStep - 1].id, question.id, a.id, { answer: text })
              }
              onSelect={() => {
                markAsCorrect(resetedChapters[chapterStep - 1].id, question.id, a.id)
                incrementQuestionStep()
              }}
              selected={a.isCorrect}
              value={a.answer}
            />
          ))}

          {/* {question.answers.length < LETTERS.length && (
            <Creator
              create={text => addAnswer(chapters[chapterStep - 1].id, question.id, text)}
              placeholder="Another Response"
            />
          )} */}
        </Flex>

        {/* <EditableAnswer
          answerField="why"
          key={`why-${question.id}`}
          onSave={text =>
            updateQuestion(chapters[chapterStep - 1].id, question.id, { why: text })
          }
          value={question.why ?? ''}
        /> */}
      </Flex>
    </Flex>
  )
}


// const extractEveryQuestionFromChapters = (chapters: ChapterWithQuestions[]) => {
//   const questions: QuestionWithAnswers[] = []
//   chapters.forEach(chapter => {
//     chapter.questions.forEach(question => {
//       questions.push(question)
//     })
//   })
//   return questions
// }
