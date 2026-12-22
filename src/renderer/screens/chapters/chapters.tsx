import { useState } from 'react'
import { Badge, Button, Flex, Text, TextField } from '@radix-ui/themes'

import Creator from 'renderer/components/Creator'
import ContextMenuWrapper from 'renderer/components/ContextMenu/ContextMenuWrapper'
import ContextMenuItem from 'renderer/components/ContextMenu/ContextMenuItem'
import useNavigateWithGoBack from 'renderer/hooks/custom/useNavigateWithGoBack'
import { useGroupsData } from 'renderer/store/zustand/useGroupsData'
import type { ChapterWithQuestions } from 'shared/types/quiz'
import { useGroupCardChapters } from 'renderer/hooks/useGroupCardChapters'

export default function ChaptersScreen() {
  const navigate = useNavigateWithGoBack(true)
  const { groupId, cardId, isValid, isLoaded, card } = useGroupCardChapters()

  const chapters = card?.chapters ?? []

  const addChapter = useGroupsData((s) => s.addChapter)
  const updateChapter = useGroupsData((s) => s.updateChapter)
  const deleteChapter = useGroupsData((s) => s.deleteChapter)

  const renderChapter = (chapterId: number, play: boolean) => {
    navigate(`/groups/${groupId}/cards/${cardId}/chapters/${chapterId}?play=${play ? 1 : 0}`)
  }

  if (!isValid) return <div className="text-white">Erreur : identifiants invalides.</div>
  if (!isLoaded) return <div className="text-white">Chargement…</div>
  if (!card) return <div className="text-white">Erreur : carte introuvable.</div>

  return (
    <Flex direction="column" gap="3" p="4" style={{ width: '100%' }}>
      <Text size="6" weight="bold">{card.title}</Text>

      {chapters.length === 0 ? (
        <Text color="gray">Aucun chapitre.</Text>
      ) : (
        <Flex direction="column" gap="2">
          {chapters.map((chapter, index) => (
            <ChapterItem
              key={chapter.id}
              chapter={chapter}
              index={index}
              onSelect={() => navigate(`/groups/${groupId}/cards/${cardId}/chapters/${index + 1}`)}
              onRename={(title) => updateChapter(cardId, chapter.id, title)}
              onDelete={() => deleteChapter(cardId, chapter.id)}
              onPlayMode={() => renderChapter(chapter.id, true)}
              onEditMode={() => renderChapter(chapter.id, false)}
            />
          ))}
        </Flex>
      )}

      <Flex justify="center" gap="3">
        <Creator
          placeholder="Nouveau chapitre"
          create={(title) => addChapter(groupId, cardId, title)}
        />

        <Button
          type="button"
          onClick={() => navigate(`/groups/${groupId}/cards/${cardId}/chapters/${chapters[0]?.id}/${chapters.length}?play=1`)}
          disabled={chapters.length === 0}
        >
          Play All
        </Button>

        <Button
          type="button"
          onClick={() => navigate(`/groups/${groupId}/cards/${cardId}/chapters/${chapters[0]?.id}/${chapters.length}?play=0`)}
          disabled={chapters.length === 0}
        >
          Edit All
        </Button>
      </Flex>


    </Flex>
  )
}

type ChapterItemProps = {
  chapter: ChapterWithQuestions
  index: number
  onSelect: () => void
  onRename: (title: string) => Promise<void> | void
  onDelete: () => Promise<void> | void
  onPlayMode: () => void
  onEditMode: () => void
}

function ChapterItem({ chapter, index, onSelect, onRename, onDelete, onPlayMode, onEditMode }: ChapterItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(chapter.title)

  const startEdit = () => {
    setDraft(chapter.title)
    setIsEditing(true)
  }

  const save = async () => {
    const title = draft.trim()
    if (title && title !== chapter.title) await onRename(title)
    setIsEditing(false)
  }

  const count = chapter.questions.length

  return (
    <ContextMenuWrapper
      trigger={
        <Flex
          align="center"
          gap="4"
          p="3"
          onClick={isEditing ? undefined : onSelect}
          style={{
            backgroundColor: '#324158',
            borderRadius: '8px',
            cursor: isEditing ? 'default' : 'pointer',
          }}

        >
          <Text size="5" weight="bold">{index + 1}</Text>

          {isEditing ? (
            <>
              <TextField.Root
                autoFocus
                value={draft}
                style={{ flex: 1 }}
                onChange={(e) => setDraft(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => {
                  e.stopPropagation()
                  if (e.key === 'Enter') save()
                  if (e.key === 'Escape') setIsEditing(false)
                }}
              />
              <Button
                variant="soft"
                onClick={(e) => { e.stopPropagation(); setIsEditing(false) }}
              >
                Cancel
              </Button>
              <Button
                disabled={draft.trim().length === 0}
                onClick={(e) => { e.stopPropagation(); save() }}
              >
                Save
              </Button>
            </>
          ) : (
            <>
              <Text size="4" style={{ flex: 1, wordBreak: 'break-word' }}>
                {chapter.title}
              </Text>
              <Button
                variant="soft"
                onClick={(e) => { e.stopPropagation(); onEditMode() }}
              >
                Edit
              </Button>
              <Button
                variant="outline"
                onClick={(e) => { e.stopPropagation(); onPlayMode() }}
              >
                Play
              </Button>
              <Badge>{count} question{count > 1 ? 's' : ''}</Badge>
            </>
          )}
        </Flex>
      }
    >
      <ContextMenuItem title="Renommer" onClickFunction={startEdit} />
      <ContextMenuItem title="Supprimer" onClickFunction={() => onDelete()} />
    </ContextMenuWrapper>
  )
}
