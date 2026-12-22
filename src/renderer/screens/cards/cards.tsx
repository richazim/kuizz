import { useParams } from 'react-router-dom'
import { Badge, Box, Flex, Grid, Heading, Text } from '@radix-ui/themes'

import Creator from 'renderer/components/Creator'
import ContextMenuWrapper from 'renderer/components/ContextMenu/ContextMenuWrapper'
import ContextMenuItem from 'renderer/components/ContextMenu/ContextMenuItem'
import { useGroupsData } from 'renderer/store/zustand/useGroupsData'
import Card from './components/Card'

export default function CardsScreen() {
  const { id } = useParams()
  const groupId = Number(id)
  const isValidId = Number.isInteger(groupId)

  const isLoaded = useGroupsData(state => state.isLoaded)
  const group = useGroupsData(state => state.groups.find(g => g.id === groupId))
  const addCard = useGroupsData(state => state.addCard)
  const deleteCard = useGroupsData(state => state.deleteCard)

  if (!isValidId) {
    return (
      <div className="text-white">Erreur : identifiant de groupe invalide.</div>
    )
  }

  if (!isLoaded) {
    return <div className="text-white">Chargement…</div>
  }

  if (!group) {
    return <div className="text-white">Erreur : groupe introuvable.</div>
  }

  const createCard = async (name: string) => {
    await addCard(groupId, name)
  }

  const removeCard = async (cardId: number) => {
    await deleteCard(groupId, cardId)
  }

  return (
      <Box
        px="5"
        py="5"
        style={{ paddingBottom: 100 }} // room for the fixed footer
      >
        {/* Header */}
        <Flex align="center" gap="3" mb="5">
          <Heading size="6">{group.name}</Heading>
          <Badge radius="full" size="2" variant="soft">
            {group.cards.length} {group.cards.length === 1 ? 'card' : 'cards'}
          </Badge>
        </Flex>

        {/* Content */}
        {group.cards.length === 0 ? (
          <Flex
            align="center"
            direction="column"
            gap="2"
            justify="center"
            py="9"
            style={{
              border: '1px dashed var(--gray-a6)',
              borderRadius: 'var(--radius-4)',
            }}
          >
            <Text size="5" weight="medium">No cards yet</Text>
            <Text color="gray" size="2">
              Create your first card using the field below.
            </Text>
          </Flex>
        ) : (
          <Grid
            columns={{ initial: '1', sm: '2', lg: '3' }}
            gap="4"
          >
            {group.cards.map(card => (
              <ContextMenuWrapper
                key={card.id}
                trigger={
                  <div>
                    <Card cardId={card.id} groupId={groupId} title={card.title} />
                  </div>
                }
              >
                <ContextMenuItem
                  onClickFunction={() => removeCard(card.id)}
                  title="Supprimer"
                />
              </ContextMenuWrapper>
            ))}
          </Grid>
        )}

        {/* Floating creator bar */}
        <Flex
          align="center"
          justify="center"
          p="3"
          style={{
            position: 'fixed',
            left: 0,
            right: 0,
            bottom: 0,
            background: 'var(--color-panel-translucent)',
            backdropFilter: 'blur(12px)',
            borderTop: '1px solid var(--gray-a5)',
          }}
        >
          <Creator create={createCard} placeholder="Card Name" />
        </Flex>
      </Box>
    )
}
