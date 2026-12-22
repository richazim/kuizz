// renderer/hooks/custom/useCardChapters.ts
import { useParams } from 'react-router-dom'
import { useGroupsData } from 'renderer/store/zustand/useGroupsData'

export function useGroupCardChapters() {
  const params = useParams()
  const groupId = Number(params.groupId)
  const cardId = Number(params.cardId)
  const isValid = Number.isInteger(groupId) && Number.isInteger(cardId)

  const isLoaded = useGroupsData((s) => s.isLoaded)

  // Le sélecteur retourne directement la carte : le composant ne se
  // re-rend que si cette carte change
  const card = useGroupsData((s) =>
    s.groups
      .find((g) => g.id === groupId)
      ?.cards.find((c) => c.id === cardId)
  )



  return {
    groupId,
    cardId,
    isValid,
    isLoaded,
    card,
  }
}
