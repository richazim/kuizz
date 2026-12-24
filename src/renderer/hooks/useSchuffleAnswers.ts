import { useMemo } from 'react'

function shuffle<T>(array: T[]): T[] {
  const copy = [...array]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function useShuffledAnswers<T extends { id: number }>(answers: T[]) {
  // ne change que si la liste des réponses change
  const key = answers.map(a => a.id).join(',')

  const order = useMemo(() => shuffle(key.split(',').map(Number)), [key])

  // on mélange les ids, mais on lit toujours les données à jour
  return order.flatMap(id => answers.filter(a => a.id === id))
}
