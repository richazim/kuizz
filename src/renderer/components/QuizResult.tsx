import { useMemo, useState } from 'react'
import {
  Badge,
  Box,
  Button,
  Card,
  Flex,
  Progress,
  Text,
} from '@radix-ui/themes'
import type { ChapterWithQuestions } from 'shared/types/quiz'
import { useChForPlayer } from 'renderer/store/zustand/useChForPlayer'
import { userInfo } from 'os'
import { DisplayMode } from './EditableAnswer'

// interface QuizResultProps {
//   userIncorrectChQuestionsAnswers: ChapterWithQuestions[]
// }

export const countTotalQuestions = (chapters: ChapterWithQuestions[]): number =>
  chapters.reduce((total, chapter) => total + chapter.questions.length, 0)

export const getCorrectIds = (ref: ChapterWithQuestions[]) => {
  return new Set<number>(
    ref.flatMap(ch =>
      ch.questions.flatMap(qu =>
        qu.answers.filter(a => a.isCorrect).map(a => a.id)
      )
    )
  )
}

export const countIncorrectQuestions = (
  chapters: ChapterWithQuestions[], // isCorrect = réponse choisie par le joueur
  ref: ChapterWithQuestions[] // isCorrect = vraie bonne réponse
): number => {
  // Ensemble des ids des vraies bonnes réponses
  const correctIds = getCorrectIds(ref)

  console.log("correctIds", correctIds)

  let total = 0

  for (const ch of chapters) {
    for (const qu of ch.questions) {
      for (const ans of qu.answers) {
        if (ans.isCorrect) {
          const isReallyCorrect = correctIds.has(ans.id)
          if (!isReallyCorrect) {
            total++
          }
        }
      }
    }
  }

  return total
}

export const removeCorrectAnswers = (
  chapters: ChapterWithQuestions[], // isCorrect = réponse choisie par le joueur
  ref: ChapterWithQuestions[] // isCorrect = vraie bonne réponse
): ChapterWithQuestions[] => {
  const correctIds = getCorrectIds(ref) // calculé une seule fois

  return chapters
    .map(ch => ({
      ...ch,
      questions: ch.questions.filter(qu => {
        const chosen = qu.answers.find(a => a.isCorrect)
        // On garde la question si pas de réponse choisie, ou si elle est fausse
        return !chosen || !correctIds.has(chosen.id)
      }),
    }))
    .filter(ch => ch.questions.length > 0)
}

function QuizResult() {
  const [open, setOpen] = useState(false)

  // const trueChaWithQuestionsAnswers = usePlayerQuiz(s => s.chQuestionsWithCorrectAnswer);
  // const userChWithQuestionsAnswers = usePlayerQuiz(s => s.chQuestionsWithUserAnswer);
  // const chQuestionsWithIncorrectUserAnswer = usePlayerQuiz(s => s.chQuestionsWithIncorrectUserAnswer);

  const chapters = useChForPlayer(s => s.chapters)
  const ref = useChForPlayer(s => s.ref)

  console.log(chapters[0].questions[0].answers, ref[0].questions[0].answers)

  const newChapters = useMemo(() => removeCorrectAnswers(chapters, ref), [chapters])

  // console.log("trueChaWithQuestionsAnswers", trueChaWithQuestionsAnswers)
  // console.log("userChWithQuestionsAnswers", userChWithQuestionsAnswers)
  // console.log("chQuestionsWithIncorrectUserAnswer", chQuestionsWithIncorrectUserAnswer)

  // const results = chapters.flatMap((chapter, ci) =>
  //   chapter.questions.map(question => {
  //     const userQuestion = userChapters[ci]?.questions.find(q => q.id === question.id)
  //     const userAnswer = userQuestion?.answers.find(a => a.isCorrect)
  //     const correctAnswer = question.answers.find(a => a.isCorrect)
  //     return {
  //       chapterTitle: chapter.title,
  //       question,
  //       userAnswer,
  //       correctAnswer,
  //       isRight: !!userAnswer && userAnswer.id === correctAnswer?.id,
  //     }
  //   })
  // )

  // const score = results.filter(r => r.isRight).length
  // const wrongIsThere = (totalQuestions - score) > 0
  const totalQuestions = useMemo(
    () => countTotalQuestions(chapters),
    [chapters]
  )
  const totalIncorrectQuestions = useMemo(
    () => countIncorrectQuestions(chapters, ref),
    [chapters]
  )

  const totalCorrectQuestions = totalQuestions - totalIncorrectQuestions
  const percent =
    totalQuestions === 0
      ? 0
      : Math.round((totalCorrectQuestions / totalQuestions) * 100)

  return (
    <Flex
      align="center"
      direction="column"
      gap="4"
      style={{ width: '60vw', margin: '0 auto' }}
    >
      <Text size="6" weight="bold">
        Quiz completed!
      </Text>

      {/* ─── Score ─── */}
      <Card style={{ width: '100%' }}>
        <Flex align="center" direction="column" gap="2">
          <Text size="8" weight="bold">
            {totalCorrectQuestions} / {totalQuestions}
          </Text>
          <Progress color={percent >= 50 ? 'green' : 'red'} value={percent} />
          <Text color="gray">{percent} % de bonnes réponses</Text>
        </Flex>
      </Card>

      {/* ─── Dépliant des erreurs ─── */}
      {percent === 100 ? (
        <Badge color="green" size="3">
          Aucune erreur, bravo !
        </Badge>
      ) : (
        <>
          <Button onClick={() => setOpen(o => !o)} variant="soft">
            {open ? '▲ Masquer' : '▼ Voir'} les erreurs (
            {totalIncorrectQuestions})
          </Button>

          {open && (
            // <Flex direction="column" gap="3" style={{ width: '100%' }}>
            //   {wrong.map(({ question, chapterTitle, userAnswer, correctAnswer }) => (
            //     <Card key={question.id}>
            //       <Flex direction="column" gap="2">
            //         <Text size="1" color="gray">{chapterTitle}</Text>
            //         <Text weight="bold" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
            //           {question.question}
            //         </Text>

            //         <Box>
            //           <Badge color="red" mr="2">Ta réponse</Badge>
            //           <Text style={{ wordBreak: 'break-word' }}>
            //             {userAnswer?.answer ?? 'Aucune réponse'}
            //           </Text>
            //         </Box>

            //         <Box>
            //           <Badge color="green" mr="2">Bonne réponse</Badge>
            //           <Text style={{ wordBreak: 'break-word' }}>
            //             {correctAnswer?.answer ?? '—'}
            //           </Text>
            //         </Box>

            //         {question.why && (
            //           <Box>
            //             <Badge color="blue" mr="2">Pourquoi</Badge>
            //             <Text color="gray" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
            //               {question.why}
            //             </Text>
            //           </Box>
            //         )}
            //       </Flex>
            //     </Card>
            //   ))}
            // </Flex>

            <Flex direction="column" gap="3" style={{ width: '100%' }}>
              {newChapters.map(ch => (
                <Box
                  key={ch.id}
                  style={{
                    marginTop: '1rem',
                    padding: '0.5rem',
                    border: '1px solid #ccc',
                    borderRadius: '4px',
                  }}
                >
                  <Text color="gray" size="1">
                    {ch.title}
                  </Text>
                  {ch.questions.map(q => {
                    const userAnswer = q.answers.find(a => a.isCorrect)
                    const isAnswerCorrect = userAnswer
                      ? getCorrectIds(ref).has(userAnswer.id)
                      : false
                    const correctAnswer = ref.find(cha => (
                      cha.id === ch.id
                    ))
                    ?.questions.find(qua => (qua.id === q.id))
                    ?.answers.find(ans => ans.isCorrect)

                    return (
                      <Card key={q.id} style={{ marginTop: '0.5rem' }}>
                        <Flex direction="column" gap="2">
                          <Text
                            style={{
                              whiteSpace: 'pre-wrap',
                              wordBreak: 'break-word',
                            }}
                            weight="bold"
                          >
                            {q.question}
                          </Text>

                          <Box>
                            <Badge color="red" mr="2">
                              Ta réponse
                            </Badge>
                            <DisplayMode value={userAnswer?.answer ?? 'Aucune réponse'} onEdit={() => {}} />
                          </Box>

                          <Box>
                            <Badge color="green" mr="2">
                              Bonne réponse
                            </Badge>
                            <Text style={{ wordBreak: 'break-word' }}>
                              {/* {correctAnswer?.answer ?? '—'} */}
                              <DisplayMode value={correctAnswer?.answer ?? '-'} onEdit={() => {}} />
                            </Text>
                          </Box>

                          {q.why && (
                            <Box>
                              <Badge color="blue" mr="2">
                                Pourquoi
                              </Badge>
                              <Text
                                color="gray"
                                style={{
                                  whiteSpace: 'pre-wrap',
                                  wordBreak: 'break-word',
                                }}
                              >
                                <DisplayMode value={q.why} onEdit={() => {}} />
                              </Text>
                            </Box>
                          )}
                        </Flex>
                      </Card>
                    )
                  })}
                </Box>
              ))}
            </Flex>
          )}
        </>
      )}
    </Flex>
  )
}

export default QuizResult
