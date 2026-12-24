import { useState } from 'react'
import { Button } from '@radix-ui/themes'

type CreatorProps = {
  // Retourne `false` si la création a échoué : le champ est alors conservé
  create: (name: string) => Promise<boolean | void> | boolean | void
  placeholder?: string
}

export default function Creator({
  create,
  placeholder = 'Name',
}: CreatorProps) {
  const [input, setInput] = useState('')
  const [isCreating, setIsCreating] = useState(false)

  const name = input.trim()
  const canSubmit = name.length > 0 && !isCreating

  const submit = async () => {
    if (!canSubmit) return

    setIsCreating(true)
    try {
      const result = await create(name)
      if (result !== false) setInput('') // vide le champ sauf échec explicite
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <>
      <input
        className="input outline-0 border-2 border-[#333]"
        disabled={isCreating}
        onChange={e => setInput(e.target.value)}
        onKeyDown={e => {
          if (e.key === 'Enter') {
            e.preventDefault()
            submit()
          }
        }}
        placeholder={placeholder}
        type="text"
        value={input}
      />
      <Button disabled={!canSubmit} loading={isCreating} onClick={submit}>
        Create
      </Button>
    </>
  )
}
