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
import { FiCheckCircle } from 'react-icons/fi'
import type { ChapterWithQuestions } from 'shared/types/quiz'
import { useChForPlayer } from 'renderer/store/zustand/useChForPlayer'
import { DisplayMode } from './EditableAnswer'

export const countTotalQuestions = (chapters: ChapterWithQuestions[]): number =>
  chapters.reduce((total, chapter) => total + chapter.questions.length, 0)

// Ids des réponses marquées isCorrect
export const getCorrectIds = (chapters: ChapterWithQuestions[]) =>
  new Set<number>(
    chapters.flatMap(ch =>
      ch.questions.flatMap(q =>
        q.answers.filter(a => a.isCorrect).map(a => a.id)
      )
    )
  )

// Ne garde que les questions fausses : au moins une réponse diffère du corrigé
export const removeCorrectAnswers = (
  chapters: ChapterWithQuestions[], // isCorrect = réponse choisie par le joueur
  ref: ChapterWithQuestions[] // isCorrect = vraie bonne réponse
): ChapterWithQuestions[] => {
  const correctIds = getCorrectIds(ref)

  return chapters
    .map(ch => ({
      ...ch,
      questions: ch.questions.filter(q =>
        q.answers.some(a => a.isCorrect !== correctIds.has(a.id))
      ),
    }))
    .filter(ch => ch.questions.length > 0)
}

function QuizResult() {
  const [open, setOpen] = useState(false)

  const chapters = useChForPlayer(s => s.chapters)
  const ref = useChForPlayer(s => s.ref)

  const newChapters = useMemo(
    () => removeCorrectAnswers(chapters, ref),
    [chapters, ref]
  )
  const correctIds = useMemo(() => getCorrectIds(ref), [ref])

  const totalQuestions = countTotalQuestions(chapters)
  const totalIncorrectQuestions = countTotalQuestions(newChapters)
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
      {totalIncorrectQuestions === 0 ? (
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
                    const userAnswers = q.answers.filter(a => a.isCorrect)
                    const correctAnswers = q.answers.filter(a =>
                      correctIds.has(a.id)
                    )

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
                            {userAnswers.length === 0 ? (
                              <Text>Aucune réponse</Text>
                            ) : (
                              userAnswers.map(a => (
                                <DisplayMode key={a.id} value={a.answer} />
                              ))
                            )}
                          </Box>

                          <Box>
                            <Badge color="green" mr="2">
                              Bonne réponse
                            </Badge>
                            {correctAnswers.map(a => (
                              <Box
                                className=""
                                key={a.id}
                                style={{
                                  display: "flex",
                                  flexDirection: "row"
                                }}
                              >
                                <DisplayMode value={a.answer} />
                                <FiCheckCircle
                                  aria-label="Bonne réponse"
                                  className="h-4 w-4 text-green-600 shrink-0"
                                />
                              </Box>
                            ))}
                          </Box>

                          {q.why && (
                            <Box>
                              <Badge color="blue" mr="2">
                                Pourquoi
                              </Badge>
                              <DisplayMode value={q.why} />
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
