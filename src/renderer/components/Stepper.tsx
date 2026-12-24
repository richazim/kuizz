import { type ReactNode, useState } from 'react'
import { Box, Flex } from '@radix-ui/themes'
import { FaPlus } from 'react-icons/fa'
import TooltipWrapper from './Tooltip/TootipWrapper'

type StepperProps = {
  total: number // ex: nombre de chapitres de la carte
  title?: string
  onAdd?: () => void // clic sur "+" à la dernière étape
  children: (step: number) => ReactNode
}

export default function Stepper({
  total,
  title = 'Chapitre',
  onAdd,
  children,
}: StepperProps) {
  const [rawStep, setRawStep] = useState(1)

  // Si `total` diminue (chapitre supprimé), on reste dans les bornes
  const step = Math.min(Math.max(rawStep, 1), Math.max(total, 1))
  const isFirst = step === 1
  const isLast = step === total

  const goNext = () => setRawStep(Math.min(step + 1, total))
  const goPrevious = () => setRawStep(Math.max(step - 1, 1))

  return (
    <div>
      <h2
        style={{
          position: 'relative',
          textAlign: 'center',
          paddingBottom: '20px',
          fontSize: '30px',
        }}
      >
        {title}
      </h2>

      {children(step)}

      <Box
        bottom="3"
        position="fixed"
        style={{
          left: '50%',
          transform: 'translateX(-50%)',
          color: 'white',
          border: '2px solid white',
        }}
      >
        <Flex direction="row" gap="9" justify="between">
          <button
            disabled={isFirst}
            onClick={goPrevious}
            style={{
              padding: '8px 8px 8px 15px',
              backgroundColor: isFirst ? 'transparent' : 'orange',
              height: '100%',
            }}
            type="button"
          >
            Retour
          </button>

          <span style={{ padding: '8px' }}>
            {step}/{total}
          </span>

          <button
            disabled={isLast}
            onClick={goNext}
            style={{
              padding: '8px 15px 8px 8px',
              backgroundColor: isLast ? 'transparent' : 'orange',
              height: '100%',
            }}
            type="button"
          >
            Suivant
          </button>
        </Flex>
      </Box>

      {isLast && (
        <TooltipWrapper
          placeholder="Ajouter une Q&A"
          style={{ position: 'absolute', right: '20%', bottom: '10%' }}
        >
          <Flex direction="row" justify="center">
            <button
              aria-label="Ajouter une Q&A"
              onClick={onAdd}
              style={{ backgroundColor: 'blue' }}
              type="button"
            >
              <FaPlus size={70} />
            </button>
          </Flex>
        </TooltipWrapper>
      )}
    </div>
  )
}
