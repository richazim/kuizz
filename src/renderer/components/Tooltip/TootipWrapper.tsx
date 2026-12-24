import type * as React from 'react'
import { Tooltip } from 'radix-ui'
import './tootip_wrapper.css'
import type { ButtonProps } from '@radix-ui/themes'

interface TooltipProps extends ButtonProps {
  children: React.ReactNode
  placeholder: string
}

export default function TooltipWrapper({
  children,
  placeholder,
  ...rest
}: TooltipProps) {
  return (
    <Tooltip.Provider>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <button className="IconButton" {...rest}>
            {children}
          </button>
        </Tooltip.Trigger>

        <Tooltip.Portal>
          <Tooltip.Content
            className="TooltipContent"
            color="white"
            sideOffset={5}
          >
            {placeholder}
            <Tooltip.Arrow className="TooltipArrow" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  )
}
