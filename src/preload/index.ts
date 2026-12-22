import { contextBridge, ipcRenderer } from 'electron'
import type { Group, Card, NewCard, NewChapter } from '../db/schemas'
import type { GroupWithCards } from '../shared/types/quiz'

declare global {
  interface Window {
    App: typeof API
  }
}

const invoke = (channel: string, ...args: unknown[]) =>
  ipcRenderer.invoke(channel, ...args)

const API = {
  sayHelloFromBridge: () => console.log('\nHello from bridgeAPI! 👋\n\n'),
  username: process.env.USER,
  groups: {
    getAll: () => invoke('groups:getAll'),
    getById: (id: number) => invoke('groups:getById', id),
    create: (data: unknown) => invoke('groups:create', data),
    update: (id: number, data: unknown) => invoke('groups:update', id, data),
    delete: (id: number) => invoke('groups:delete', id),
  },
  cards: {
    getByGroup: (groupId: number) => invoke('cards:getByGroup', groupId),
    create: (data: unknown) => invoke('cards:create', data),
    update: (id: number, data: unknown) => invoke('cards:update', id, data),
    delete: (id: number) => invoke('cards:delete', id),
  },
  chapters: {
    getByCard: (cardId: number) => invoke('chapters:getByCard', cardId),
    create: (data: Pick<NewChapter, 'cardId' | 'title' | 'position'>) =>
      invoke('chapters:create', data),
    update: (id: number, data: unknown) => invoke('chapters:update', id, data),
    delete: (id: number) => invoke('chapters:delete', id),
  },
  questions: {
    getByChapter: (chapterId: number) =>
      invoke('questions:getByChapter', chapterId),
    getWithAnswers: (id: number) => invoke('questions:getWithAnswers', id),
    create: (data: unknown) => invoke('questions:create', data),
    update: (id: number, data: unknown) => invoke('questions:update', id, data),
    delete: (id: number) => invoke('questions:delete', id),
  },
  answers: {
    getByQuestion: (questionId: number) =>
      invoke('answers:getByQuestion', questionId),
    create: (data: unknown) => invoke('answers:create', data),
    update: (id: number, data: unknown) => invoke('answers:update', id, data),
    delete: (id: number) => invoke('answers:delete', id),
    isCorrect: (id: number) =>
        invoke('answers:isCorrect', id),
  },
  quiz: {
    getAll: () => {
      return invoke('quiz:getAll')
    },
    import: (data: unknown) => invoke('quiz:import', data),
  },


  getName: () => invoke('app:getName'),
  getVersion: () => invoke('app:getVersion'),
  openExternal: (url: string) => invoke('app:openExternal', url) as Promise<void>,

}

contextBridge.exposeInMainWorld('App', API)
