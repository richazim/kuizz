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

  const addChapter = useGroupsData(s => s.addChapter)
  const updateChapter = useGroupsData(s => s.updateChapter)
  const deleteChapter = useGroupsData(s => s.deleteChapter)

  const renderChapter = (chapterId: number, play: boolean) => {
    navigate(
      `/groups/${groupId}/cards/${cardId}/chapters/${chapterId}?play=${play ? 1 : 0}`
    )
  }

  if (!isValid)
    return <div className="text-white">Erreur : identifiants invalides.</div>
  if (!isLoaded) return <div className="text-white">Chargement…</div>
  if (!card)
    return <div className="text-white">Erreur : carte introuvable.</div>

  return (
    <Flex direction="column" gap="3" p="4" style={{ width: '100%' }}>
      <Text size="6" weight="bold">
        {card.title}
      </Text>

      {chapters.length === 0 ? (
        <Text color="gray">Aucun chapitre.</Text>
      ) : (
        <Flex direction="column" gap="2">
          {chapters.map((chapter, index) => (
            <ChapterItem
              chapter={chapter}
              index={index}
              key={chapter.id}
              onDelete={() => deleteChapter(cardId, chapter.id)}
              onEditMode={() => renderChapter(chapter.id, false)}
              onPlayMode={() => renderChapter(chapter.id, true)}
              onRename={title => updateChapter(cardId, chapter.id, title)}
              onSelect={() =>
                navigate(
                  `/groups/${groupId}/cards/${cardId}/chapters/${index + 1}`
                )
              }
            />
          ))}
        </Flex>
      )}

      <Flex gap="3" justify="center">
        <Creator
          create={title => addChapter(groupId, cardId, title)}
          placeholder="Nouveau chapitre"
        />

        <Button
          disabled={chapters.length === 0}
          onClick={() =>
            navigate(
              `/groups/${groupId}/cards/${cardId}/chapters/${chapters[0]?.id}/${chapters.length}?play=1`
            )
          }
          type="button"
        >
          Play All
        </Button>

        <Button
          disabled={chapters.length === 0}
          onClick={() =>
            navigate(
              `/groups/${groupId}/cards/${cardId}/chapters/${chapters[0]?.id}/${chapters.length}?play=0`
            )
          }
          type="button"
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

function ChapterItem({
  chapter,
  index,
  onSelect,
  onRename,
  onDelete,
  onPlayMode,
  onEditMode,
}: ChapterItemProps) {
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
          onClick={isEditing ? undefined : onSelect}
          p="3"
          style={{
            backgroundColor: '#324158',
            borderRadius: '8px',
            cursor: isEditing ? 'default' : 'pointer',
          }}
        >
          <Text size="5" weight="bold">
            {index + 1}
          </Text>

          {isEditing ? (
            <>
              <TextField.Root
                autoFocus
                onChange={e => setDraft(e.target.value)}
                onClick={e => e.stopPropagation()}
                onKeyDown={e => {
                  e.stopPropagation()
                  if (e.key === 'Enter') save()
                  if (e.key === 'Escape') setIsEditing(false)
                }}
                style={{ flex: 1 }}
                value={draft}
              />
              <Button
                onClick={e => {
                  e.stopPropagation()
                  setIsEditing(false)
                }}
                variant="soft"
              >
                Cancel
              </Button>
              <Button
                disabled={draft.trim().length === 0}
                onClick={e => {
                  e.stopPropagation()
                  save()
                }}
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
                onClick={e => {
                  e.stopPropagation()
                  onEditMode()
                }}
                variant="soft"
              >
                Edit
              </Button>
              <Button
                onClick={e => {
                  e.stopPropagation()
                  onPlayMode()
                }}
                variant="outline"
              >
                Play
              </Button>
              <Badge>
                {count} question{count > 1 ? 's' : ''}
              </Badge>
            </>
          )}
        </Flex>
      }
    >
      <ContextMenuItem onClickFunction={startEdit} title="Renommer" />
      <ContextMenuItem onClickFunction={() => onDelete()} title="Supprimer" />
    </ContextMenuWrapper>
  )
}
