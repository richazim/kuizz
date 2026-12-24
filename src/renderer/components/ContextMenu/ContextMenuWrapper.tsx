import { ContextMenu } from '@radix-ui/themes'
import type { ReactNode } from 'react'

export default function ContextMenuWrapper({
  trigger,
  children,
}: {
  trigger: ReactNode
  children: React.ReactNode | React.ReactNode[]
}) {
  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger>
        <span>
          {' '}
          {/* Pour que <ContextMenu.Trigger> puisse avoir un élément Html
          valide sur lequel accroché l'évenement de clic */}
          {trigger}
        </span>
      </ContextMenu.Trigger>
      <ContextMenu.Content>{children}</ContextMenu.Content>
    </ContextMenu.Root>
  )
}
