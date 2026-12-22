// src/shared/types/quiz.ts
import type { Group, Card, Chapter, Question, Answer } from '../../db/schemas'

export type QuestionWithAnswers = Question & { answers: Answer[] }
export type ChapterWithQuestions = Chapter & { questions: QuestionWithAnswers[] }
export type CardWithChapters = Card & { chapters: ChapterWithQuestions[] }
export type GroupWithCards = Group & { cards: CardWithChapters[] }
