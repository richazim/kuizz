import { useState } from 'react'
import { Box, Button, Flex, Text, TextArea } from '@radix-ui/themes'
import ContextMenuWrapper from './ContextMenu/ContextMenuWrapper'
import ContextMenuItem from './ContextMenu/ContextMenuItem'

import ReactMarkdown from 'react-markdown'
/*
Plugin de ReactMarkdown (rehype-highlight) qui gère :
- la coloration syntaxique des blocs de code avec highlight.js
- la reconnaissance du langage indiqué après les ``` (ex. ```ts, ```python)
- l'ajout de classes CSS (hljs-keyword, hljs-string, etc.), stylées par le thème importé (github-dark.css)
*/
import rehypeHighlight from 'rehype-highlight'
/*
Plugin de ReactMarkdown (remark-gfm) qui gère la syntaxe GitHub Flavored Markdown :
- les tableaux
- les listes de tâches (- [ ] et - [x])
- le texte barré (~~texte~~)
- les liens automatiques (URL et adresses e-mail)
- les notes de bas de page ([^1])
*/
import remarkGfm from 'remark-gfm'
/**
 * Fichier CSS pour appliquer le style GitHub (thème sombre) au Markdown rendu :
 * titres, listes, tableaux, citations, liens et blocs de code.
 * Il cible uniquement les éléments placés dans un conteneur ayant la classe "markdown-body".
 * Les couleurs de la syntaxe du code viennent, elles, du thème highlight.js (github-dark.css).
 */
import 'github-markdown-css/github-markdown-dark.css'
// Appliquer du style au code de React Markdown : github.css pour le thème light et github-dark.css pour le sombre
import 'highlight.js/styles/github-dark.css'

type EditableQuestionProps = {
  value: string
  onSave: (newValue: string) => Promise<void> | void
}

export default function EditableQuestion({
  value,
  onSave,
}: EditableQuestionProps) {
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
        <Box p="4" style={{ border: '2px solid white' }} width="100%">
          {isEditing ? (
            <EditMode
              initialValue={value}
              onCancel={() => setIsEditing(false)}
              onSave={handleSave}
            />
          ) : (
            <DisplayMode onEdit={() => setIsEditing(true)} value={value} />
          )}
        </Box>
      }
    >
      <ContextMenuItem
        onClickFunction={() => setIsEditing(true)}
        title="Edit"
      />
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
        onChange={e => setDraft(e.target.value)}
        onClick={e => e.stopPropagation()}
        onKeyDown={handleKeyDown}
        value={draft}
      />
      <Flex direction="row" gap="4" justify="center">
        <Button
          disabled={isSaving}
          onClick={e => {
            e.stopPropagation()
            onCancel()
          }}
          variant="soft"
        >
          Cancel
        </Button>
        <Button
          disabled={draft.trim().length === 0}
          loading={isSaving}
          onClick={e => {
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
    <Flex align="start" direction="row" gap="2">
      <Text size="5" weight="bold">
        Q:
      </Text>
      <Box
        className="markdown-body"
        onDoubleClick={onEdit}
        style={{
          wordBreak: 'break-word',
          cursor: 'text',
          minWidth: 0,
          flex: 1,
        }}
      >
        <ReactMarkdown
          rehypePlugins={[rehypeHighlight]}
          remarkPlugins={[remarkGfm]}
        >
          {value}
        </ReactMarkdown>
      </Box>
    </Flex>
  )
}
