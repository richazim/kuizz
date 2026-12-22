import { useState } from 'react'
import { Box, Button, Flex, Text, TextArea } from '@radix-ui/themes'
import ContextMenuWrapper from './ContextMenu/ContextMenuWrapper'
import ContextMenuItem from './ContextMenu/ContextMenuItem'

import ReactMarkdown from 'react-markdown'
import rehypeHighlight from 'rehype-highlight'
import 'highlight.js/styles/github-dark.css' // : github.css pour le thème light et github-dark.css pour le sombre

type EditableQuestionProps = {
  value: string
  onSave: (newValue: string) => Promise<void> | void
}

export default function EditableQuestion({ value, onSave }: EditableQuestionProps) {
  const [isEditing, setIsEditing] = useState(false)

  const handleSave = async (newValue: string) => {
    const trimmed = newValue.trim()
    // Rien à faire si vide ou inchangé
    if (trimmed.length > 0 && trimmed !== value) {
      await onSave(trimmed)
    }
    setIsEditing(false)
  }

  return (
    <ContextMenuWrapper
      trigger={
        <Box p="4" width="100%" style={{ border: '2px solid white' }}>
          {isEditing ? (
            <EditMode
              initialValue={value}
              onCancel={() => setIsEditing(false)}
              onSave={handleSave}
            />
          ) : (
            <DisplayMode value={value} onEdit={() => setIsEditing(true)} />
          )}
        </Box>
      }
    >
      <ContextMenuItem title="Edit" onClickFunction={() => setIsEditing(true)} />
    </ContextMenuWrapper>
  )
}

type EditModeProps = {
  initialValue: string
  onSave: (value: string) => Promise<void>
  onCancel: () => void
}

function EditMode({ initialValue, onSave, onCancel }: EditModeProps) {
  const [draft, setDraft] = useState(initialValue)
  const [isSaving, setIsSaving] = useState(false)

  const save = async () => {
    if (isSaving) return
    setIsSaving(true)
    try {
      await onSave(draft)
    } finally {
      setIsSaving(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    e.stopPropagation()
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      save() // Shift+Entrée = retour à la ligne
    } else if (e.key === 'Escape') {
      onCancel()
    }
  }

  return (
    <Flex direction="column" gap="3">
      <TextArea
        autoFocus
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        onClick={(e) => e.stopPropagation()}
      />
      <Flex direction="row" justify="center" gap="4">
        <Button
          variant="soft"
          disabled={isSaving}
          onClick={(e) => {
            e.stopPropagation()
            onCancel()
          }}
        >
          Cancel
        </Button>
        <Button
          loading={isSaving}
          disabled={draft.trim().length === 0}
          onClick={(e) => {
            e.stopPropagation()
            save()
          }}
        >
          Save
        </Button>
      </Flex>
    </Flex>
  )
}

type DisplayModeProps = {
  value: string
  onEdit: () => void
}

function DisplayMode({ value, onEdit }: DisplayModeProps) {
  return (
    <Flex direction="row" gap="2" align="start">
      <Text size="5" weight="bold">Q:</Text>
      <Box
        onDoubleClick={onEdit}
        className="markdown-body"
        style={{ wordBreak: 'break-word', cursor: 'text', minWidth: 0, flex: 1 }}
      >
        <ReactMarkdown rehypePlugins={[rehypeHighlight]}>
          {value}
        </ReactMarkdown>
      </Box>
    </Flex>
  )
}
