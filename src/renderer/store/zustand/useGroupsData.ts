// src/renderer/store/useGroupsData.ts
import { create } from 'zustand'
import type {
  CardWithChapters,
  ChapterWithQuestions,
  GroupWithCards,
  QuestionWithAnswers,
} from 'shared/types/quiz'

// Hors du store : remplace immutablement un chapitre, où qu'il soit dans l'arbre
const patchChapter = (
  groups: GroupWithCards[],
  chapterId: number,
  fn: (ch: ChapterWithQuestions) => ChapterWithQuestions
): GroupWithCards[] =>
  groups.map(g => ({
    ...g,
    cards: g.cards.map(c => ({
      ...c,
      chapters: c.chapters.map(ch => (ch.id === chapterId ? fn(ch) : ch)),
    })),
  }))

const patchQuestion = (
  groups: GroupWithCards[],
  chapterId: number,
  questionId: number,
  fn: (q: QuestionWithAnswers) => QuestionWithAnswers
) =>
  patchChapter(groups, chapterId, ch => ({
    ...ch,
    questions: ch.questions.map(q => (q.id === questionId ? fn(q) : q)),
  }))

const findChapter = (groups: GroupWithCards[], chapterId: number) =>
  groups
    .flatMap(g => g.cards)
    .flatMap(c => c.chapters)
    .find(ch => ch.id === chapterId)

// Hors du store : remplace immutablement les chapitres d'une carte
const patchCardChapters = (
  groups: GroupWithCards[],
  cardId: number,
  fn: (chapters: ChapterWithQuestions[]) => ChapterWithQuestions[]
): GroupWithCards[] =>
  groups.map(g => ({
    ...g,
    cards: g.cards.map(c =>
      c.id === cardId ? { ...c, chapters: fn(c.chapters) } : c
    ),
  }))

// Change l'état d'une seule réponse, sans toucher aux autres
const setAnswerCorrect = async (
  set: (partial: Partial<GroupsState>) => void,
  get: () => GroupsState,
  chapterId: number,
  questionId: number,
  answerId: number,
  isCorrect: boolean
) => {
  const answer = findChapter(get().groups, chapterId)
    ?.questions.find(q => q.id === questionId)
    ?.answers.find(a => a.id === answerId)

  // réponse introuvable, ou déjà dans le bon état
  if (!answer || answer.isCorrect === isCorrect) return

  try {
    await window.App.answers.update(answerId, { isCorrect })
    set({
      groups: patchQuestion(get().groups, chapterId, questionId, q => ({
        ...q,
        answers: q.answers.map(a =>
          a.id === answerId ? { ...a, isCorrect } : a
        ),
      })),
      error: null,
    })
  } catch (e) {
    set({ error: errorMessage(e) })
  }
}

type GroupsState = {
  groups: GroupWithCards[]
  isLoaded: boolean
  error: string | null

  init: () => Promise<GroupWithCards[]>
  insertGroup: (groupName: string) => Promise<boolean>
  deleteGroup: (groupId: number) => Promise<void>
  getCardsByGroupId: (groupId: number) => CardWithChapters[]
  addCard: (groupId: number, cardName: string) => Promise<boolean>
  deleteCard: (groupId: number, cardId: number) => Promise<void>
  addChapter: (
    groupId: number,
    cardId: number,
    title: string
  ) => Promise<boolean>
  updateChapter: (
    cardId: number,
    chapterId: number,
    title: string
  ) => Promise<void>
  deleteChapter: (cardId: number, chapterId: number) => Promise<void>
  // Types à ajouter dans GroupsState
  addQuestion: (chapterId: number, text: string) => Promise<boolean>
  updateQuestion: (
    chapterId: number,
    questionId: number,
    data: { question?: string; why?: string }
  ) => Promise<void>
  deleteQuestion: (questionId: number) => Promise<void>
  addAnswer: (
    chapterId: number,
    questionId: number,
    text: string
  ) => Promise<boolean>
  updateAnswer: (
    chapterId: number,
    questionId: number,
    answerId: number,
    data: { answer?: string }
  ) => Promise<void>
  markCorrectButResetOthers: (
    chapterId: number,
    questionId: number,
    answerId: number
  ) => Promise<void>
  markCorrect: (
    chapterId: number,
    questionId: number,
    answerId: number
  ) => Promise<void>
  markUncorrect: (
    chapterId: number,
    questionId: number,
    answerId: number
  ) => Promise<void>
}

const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : String(e)

export const useGroupsData = create<GroupsState>()((set, get) => ({
  groups: [],
  isLoaded: false,
  error: null,

  init: async () => {
    set({ isLoaded: false })
    try {
      const groups = await window.App.quiz.getAll()
      set({ groups, isLoaded: true, error: null })
      return groups
    } catch (e) {
      set({ error: errorMessage(e), isLoaded: true })
      return []
    }
  },

  insertGroup: async groupName => {
    const name = groupName.trim()
    if (name.length === 0) return false

    try {
      const created = await window.App.groups.create({ name })
      set({ groups: [...get().groups, { ...created, cards: [] }] })
      return true
    } catch (e) {
      set({ error: errorMessage(e) })
      return false
    }
  },

  deleteGroup: async groupId => {
    try {
      await window.App.groups.delete(groupId) // cascade : cartes, chapitres, etc.
      set({ groups: get().groups.filter(g => g.id !== groupId) })
    } catch (e) {
      set({ error: errorMessage(e) })
    }
  },

  getCardsByGroupId: groupId =>
    get().groups.find(g => g.id === groupId)?.cards ?? [],

  addCard: async (groupId, cardName) => {
    const title = cardName.trim()
    if (title.length === 0) return false

    try {
      const created = await window.App.cards.create({ groupId, title })
      const newCard: CardWithChapters = { ...created, chapters: [] }
      set({
        groups: get().groups.map(g =>
          g.id === groupId ? { ...g, cards: [...g.cards, newCard] } : g
        ),
      })
      return true
    } catch (e) {
      set({ error: errorMessage(e) })
      return false
    }
  },

  deleteCard: async (groupId, cardId) => {
    try {
      await window.App.cards.delete(cardId)
      set({
        groups: get().groups.map(g =>
          g.id === groupId
            ? { ...g, cards: g.cards.filter(c => c.id !== cardId) }
            : g
        ),
      })
    } catch (e) {
      set({ error: errorMessage(e) })
    }
  },
  addChapter: async (groupId, cardId, title) => {
    const card = get()
      .groups.find(g => g.id === groupId)
      ?.cards.find(c => c.id === cardId)
    if (!card) return false

    try {
      const created = await window.App.chapters.create({
        cardId,
        title,
        position: card.chapters.length,
      })
      set({
        groups: get().groups.map(g =>
          g.id !== groupId
            ? g
            : {
                ...g,
                cards: g.cards.map(c =>
                  c.id !== cardId
                    ? c
                    : {
                        ...c,
                        chapters: [
                          ...c.chapters,
                          { ...created, questions: [] },
                        ],
                      }
                ),
              }
        ),
      })
      return true
    } catch (e) {
      set({ error: errorMessage(e) })
      return false
    }
  },
  updateChapter: async (cardId, chapterId, title) => {
    try {
      const updated = await window.App.chapters.update(chapterId, { title })
      set({
        groups: patchCardChapters(get().groups, cardId, chs =>
          chs.map(ch => (ch.id === chapterId ? { ...ch, ...updated } : ch))
        ),
      })
    } catch (e) {
      set({ error: errorMessage(e) })
    }
  },

  deleteChapter: async (cardId, chapterId) => {
    try {
      await window.App.chapters.delete(chapterId) // cascade : questions + réponses
      set({
        groups: patchCardChapters(get().groups, cardId, chs =>
          chs.filter(ch => ch.id !== chapterId)
        ),
      })
    } catch (e) {
      set({ error: errorMessage(e) })
    }
  },
  // Dans create<GroupsState>()((set, get) => ({ ... }))
  addQuestion: async (chapterId, text) => {
    const value = text.trim()
    const chapter = findChapter(get().groups, chapterId)
    if (!value || !chapter) return false
    try {
      const created = await window.App.questions.create({
        chapterId,
        question: value,
        position: chapter.questions.length,
      })
      set({
        groups: patchChapter(get().groups, chapterId, ch => ({
          ...ch,
          questions: [...ch.questions, { ...created, answers: [] }],
        })),
      })
      return true
    } catch (e) {
      set({ error: errorMessage(e) })
      return false
    }
  },

  updateQuestion: async (chapterId, questionId, data) => {
    try {
      const updated = await window.App.questions.update(questionId, data)
      set({
        groups: patchQuestion(get().groups, chapterId, questionId, q => ({
          ...q,
          ...updated,
        })),
      })
    } catch (e) {
      set({ error: errorMessage(e) })
    }
  },

  deleteQuestion: async (questionId: number) => {
    try {
      await window.App.questions.delete(questionId) // cascade : ie. la suppression de question entraine la suppression de ses réponses
      set({
        groups: get().groups.map(g => ({
          ...g,
          cards: g.cards.map(c => ({
            ...c,
            chapters: c.chapters.map(ch => ({
              ...ch,
              questions: ch.questions.filter(q => q.id !== questionId),
            })),
          })),
        })),
        error: null,
      })
    } catch (e) {
      set({ error: errorMessage(e) })
    }
  },

  addAnswer: async (chapterId, questionId, text) => {
    const value = text.trim()
    const question = findChapter(get().groups, chapterId)?.questions.find(
      q => q.id === questionId
    )
    if (!value || !question) return false
    try {
      const created = await window.App.answers.create({
        questionId,
        answer: value,
        isCorrect: question.answers.length === 0, // la première réponse est correcte par défaut
        position: question.answers.length,
      })
      set({
        groups: patchQuestion(get().groups, chapterId, questionId, q => ({
          ...q,
          answers: [...q.answers, created],
        })),
      })
      return true
    } catch (e) {
      set({ error: errorMessage(e) })
      return false
    }
  },

  updateAnswer: async (chapterId, questionId, answerId, data) => {
    try {
      const updated = await window.App.answers.update(answerId, data)
      set({
        groups: patchQuestion(get().groups, chapterId, questionId, q => ({
          ...q,
          answers: q.answers.map(a => (a.id === answerId ? updated : a)),
        })),
      })
    } catch (e) {
      set({ error: errorMessage(e) })
    }
  },

  markCorrectButResetOthers: async (chapterId, questionId, answerId) => {
    const question = findChapter(get().groups, chapterId)?.questions.find(
      q => q.id === questionId
    )
    if (!question) return
    // Seules les réponses dont l'état change sont écrites en base
    const changed = question.answers.filter(
      a => a.isCorrect !== (a.id === answerId)
    )
    if (changed.length === 0) return
    try {
      // Marquer comme correct la réponse selectionné answerId
      // tout en marquand les autres réponses de questionId incorrects
      await Promise.all(
        changed.map(a =>
          window.App.answers.update(a.id, { isCorrect: a.id === answerId })
        )
      )
      set({
        groups: patchQuestion(get().groups, chapterId, questionId, q => ({
          ...q,
          answers: q.answers.map(a => ({ ...a, isCorrect: a.id === answerId })),
        })),
      })
    } catch (e) {
      set({ error: errorMessage(e) })
    }
  },

  markCorrect: async (chapterId, questionId, answerId) => {
    setAnswerCorrect(set, get, chapterId, questionId, answerId, true)
  },

  markUncorrect: async (chapterId, questionId, answerId) => {
    setAnswerCorrect(set, get, chapterId, questionId, answerId, false)
  },
}))
