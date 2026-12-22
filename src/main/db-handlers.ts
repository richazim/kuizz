// main/db-handlers.ts
import { ipcMain } from 'electron'
import { asc, eq } from 'drizzle-orm'
import type { BetterSQLite3Database } from 'drizzle-orm/better-sqlite3'
import * as schema from '../db/schemas'
import type {
  NewGroup,
  NewCard,
  NewChapter,
  NewQuestion,
  NewAnswer,
} from '../db/schemas'
import { GroupWithCards } from 'shared/types/quiz'

const { groups, cards, chapters, questions, answers } = schema

type DB = BetterSQLite3Database<typeof schema>

// Structure pour l'import d'un JSON de type globalQuiz
export type QuizImport = {
  groups: {
    name: string
    cards: {
      title: string
      chapters: {
        title: string
        questions: {
          question: string
          why?: string
          answers: { answer: string; isCorrect: boolean }[]
        }[]
      }[]
    }[]
  }[]
}

/**
 * Enregistre tous les handlers IPC liés à la base de données.
 * Retourne une fonction de nettoyage qui retire les handlers.
 */
export function registerDbHandlers(db: DB): () => void {
  const channels: string[] = []

  const handle = <A extends unknown[], R>(
    channel: string,
    fn: (...args: A) => R
  ) => {
    channels.push(channel)
    ipcMain.handle(channel, (_event, ...args) => fn(...(args as A)))
  }

  // ─── Groups ────────────────────────────────────────────
  handle('groups:getAll', () => db.select().from(groups).all())

  handle('groups:getById', (id: number) =>
    db.select().from(groups).where(eq(groups.id, id)).get()
  )

  handle('groups:create', (data: NewGroup) =>
    db.insert(groups).values(data).returning().get()
  )

  handle('groups:update', (id: number, data: Partial<NewGroup>) =>
    db.update(groups).set(data).where(eq(groups.id, id)).returning().get()
  )

  handle('groups:delete', (id: number) => {
    db.delete(groups).where(eq(groups.id, id)).run()
    return true
  })

  // ─── Cards ─────────────────────────────────────────────
  handle('cards:getByGroup', (groupId: number) =>
    db.select().from(cards).where(eq(cards.groupId, groupId)).all()
  )

  handle('cards:getById', (id: number) =>
    db.select().from(cards).where(eq(cards.id, id)).get()
  )

  handle('cards:create', (data: NewCard) =>
    db.insert(cards).values(data).returning().get()
  )

  handle('cards:update', (id: number, data: Partial<NewCard>) =>
    db.update(cards).set(data).where(eq(cards.id, id)).returning().get()
  )

  handle('cards:delete', (id: number) => {
    db.delete(cards).where(eq(cards.id, id)).run()
    return true
  })

  // ─── Chapters ──────────────────────────────────────────
  handle('chapters:getByCard', (cardId: number) =>
    db
      .select()
      .from(chapters)
      .where(eq(chapters.cardId, cardId))
      .orderBy(asc(chapters.position))
      .all()
  )

  handle('chapters:create', (data: NewChapter) =>
    db.insert(chapters).values(data).returning().get()
  )

  handle('chapters:update', (id: number, data: Partial<NewChapter>) =>
    db.update(chapters).set(data).where(eq(chapters.id, id)).returning().get()
  )

  handle('chapters:delete', (id: number) => {
    db.delete(chapters).where(eq(chapters.id, id)).run()
    return true
  })

  // ─── Questions ─────────────────────────────────────────
  handle('questions:getByChapter', (chapterId: number) =>
    db
      .select()
      .from(questions)
      .where(eq(questions.chapterId, chapterId))
      .orderBy(asc(questions.position))
      .all()
  )

  // Question + ses réponses
  handle('questions:getWithAnswers', (id: number) =>
    db.query.questions.findFirst({
      where: eq(questions.id, id),
      with: { answers: { orderBy: (a, { asc }) => [asc(a.position)] } },
    })
  )

  handle('questions:create', (data: NewQuestion) =>
    db.insert(questions).values(data).returning().get()
  )

  handle('questions:update', (id: number, data: Partial<NewQuestion>) =>
    db.update(questions).set(data).where(eq(questions.id, id)).returning().get()
  )

  handle('questions:delete', (id: number) => {
    db.delete(questions).where(eq(questions.id, id)).run()
    return true
  })

  // ─── Answers ───────────────────────────────────────────
  handle('answers:getByQuestion', (questionId: number) =>
    db
      .select()
      .from(answers)
      .where(eq(answers.questionId, questionId))
      .orderBy(asc(answers.position))
      .all()
  )

  handle('answers:create', (data: NewAnswer) =>
    db.insert(answers).values(data).returning().get()
  )

  handle('answers:update', (id: number, data: Partial<NewAnswer>) =>
    db.update(answers).set(data).where(eq(answers.id, id)).returning().get()
  )

  handle('answers:delete', (id: number) => {
    db.delete(answers).where(eq(answers.id, id)).run()
    return true
  })

  handle('answers:isCorrect', (answerId: number) => {
    const row = db
      .select({ isCorrect: answers.isCorrect })
      .from(answers)
      .where(eq(answers.id, answerId))
      .get()

    return row?.isCorrect ?? false
  })

  // ─── Quiz complet (structure imbriquée) ────────────────
  handle('quiz:getAll', () => {

    return db.query.groups.findMany({
      with: {
        cards: {
          with: {
            chapters: {
              orderBy: (c, { asc }) => [asc(c.position)],
              with: {
                questions: {
                  orderBy: (q, { asc }) => [asc(q.position)],
                  with: {
                    answers: { orderBy: (a, { asc }) => [asc(a.position)] },
                  },
                },
              },
            },
          },
        },
      },
    })
  })

  // Import d'un JSON de type globalQuiz, dans une transaction
  handle('quiz:import', (data: QuizImport) => {
    db.transaction(tx => {
      for (const g of data.groups) {
        const group = tx
          .insert(groups)
          .values({ name: g.name })
          .returning({ id: groups.id })
          .get()

        for (const c of g.cards) {
          const card = tx
            .insert(cards)
            .values({ groupId: group.id, title: c.title })
            .returning({ id: cards.id })
            .get()

          c.chapters.forEach((ch, ci) => {
            const chapter = tx
              .insert(chapters)
              .values({ cardId: card.id, title: ch.title, position: ci })
              .returning({ id: chapters.id })
              .get()

            ch.questions.forEach((q, qi) => {
              const question = tx
                .insert(questions)
                .values({
                  chapterId: chapter.id,
                  question: q.question,
                  why: q.why,
                  position: qi,
                })
                .returning({ id: questions.id })
                .get()

              if (q.answers.length > 0) {
                tx.insert(answers)
                  .values(
                    q.answers.map((a, ai) => ({
                      questionId: question.id,
                      answer: a.answer,
                      isCorrect: a.isCorrect,
                      position: ai,
                    }))
                  )
                  .run()
              }
            })
          })
        }
      }
    })
    return true
  })

  

  // Nettoyage
  return () =>
    channels.forEach(c => {
      ipcMain.removeHandler(c)
    })
}
