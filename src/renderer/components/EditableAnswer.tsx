import { useState } from 'react'
import { Flex, Text, TextArea, Box } from '@radix-ui/themes'
import { IoMdClose } from 'react-icons/io'
import { GrValidate } from 'react-icons/gr'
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

export type AnswerLetter = 'A' | 'B' | 'C' | 'D' | 'E' | 'F'
export type AnswerField = AnswerLetter | 'why'

type EditableAnswerProps = {
  answerField: AnswerField
  value: string
  onSave: (newValue: string) => Promise<void> | void
  selected?: boolean
  onSelect?: () => void
}

export default function EditableAnswer({
  answerField,
  value,
  onSave,
  selected = false,
  onSelect,
}: EditableAnswerProps) {
  // Permet au composant d'afficher à l'utilisateur l'input dès que isEditing est true.
  const [isEditing, setIsEditing] = useState(false)

  const handleSave = async (newValue: string) => {
    const trimmed = newValue.trim()
    if (trimmed.length > 0 && trimmed !== value) {
      await onSave(trimmed)
    }
    setIsEditing(false)
  }

  return (
    <ContextMenuWrapper
      trigger={
        <Flex
          align="center"
          direction="row"
          gap="6"
          minHeight="50px"
          onClick={onSelect}
          p="4"
          pl="6"
          style={{
            backgroundColor: '#324158',
            borderRadius: '8px',
            border: `5px solid ${selected ? 'blue' : 'transparent'}`,
          }}
          width="100%"
        >
          {isEditing ? (
            <EditMode
              initialValue={value}
              onCancel={() => setIsEditing(false)}
              onSave={handleSave}
            />
          ) : (
            <>
              {/* Numéro A ou B ou ... */}
              <Text size="5" weight="bold">
                {answerField.toUpperCase()}
              </Text>
              {/* La réponse affiché */}
              <DisplayMode value={value} />
            </>
          )}
        </Flex>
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
    if (e.key === 'Escape') {
      e.stopPropagation()
      e.preventDefault()
      onCancel()
    }
  }

  return (
    <>
      <TextArea
        autoFocus
        onChange={e => setDraft(e.target.value)}
        onClick={e => e.stopPropagation()}
        onKeyDown={e => handleKeyDown(e)}
        resize="vertical"
        style={{
          width: '100%',
        }}
        value={draft}
      />
      <IoMdClose
        onClick={e => {
          e.stopPropagation()
          onCancel()
        }}
        size={30}
        style={{ cursor: 'pointer' }}
      />
      <GrValidate
        onClick={e => {
          e.stopPropagation()
          if (draft.trim()) save()
        }}
        size={25}
        style={{
          cursor: draft.trim() ? 'pointer' : 'not-allowed',
          opacity: draft.trim() ? 1 : 0.4,
        }}
      />
    </>
  )
}

type DisplayModeProps = {
  value: string
}

export function DisplayMode({ value }: DisplayModeProps) {
  return (
    <Box
      className="markdown-body"
      style={{
        cursor: 'pointer',
        flex: 1,
        // userSelect: 'text'
        backgroundColor: 'transparent',
        fontSize: '20px',
      }}
    >
      <ReactMarkdown
        rehypePlugins={[rehypeHighlight]}
        remarkPlugins={[remarkGfm]}
      >
        {value}
      </ReactMarkdown>
    </Box>
  )
}
