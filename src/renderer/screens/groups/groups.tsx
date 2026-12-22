import { useEffect } from 'react'
import { FaFolder } from 'react-icons/fa'
import { Badge, Box, Flex, Grid, Heading, Text } from '@radix-ui/themes'

import Creator from 'renderer/components/Creator'
import ContextMenuWrapper from 'renderer/components/ContextMenu/ContextMenuWrapper'
import ContextMenuItem from 'renderer/components/ContextMenu/ContextMenuItem'
import { useGroupsData } from 'renderer/store/zustand/useGroupsData'
import useNavigateWithGoBack from 'renderer/hooks/custom/useNavigateWithGoBack'

export function GroupsScreen() {
  const navigate = useNavigateWithGoBack(true)
  const groups = useGroupsData(state => state.groups)
  const isLoaded = useGroupsData(state => state.isLoaded)
  const error = useGroupsData(state => state.error)
  const init = useGroupsData(state => state.init)
  const insertGroup = useGroupsData(state => state.insertGroup)
  const deleteGroup = useGroupsData(state => state.deleteGroup)

  // Charge les groupes depuis la base au montage
  useEffect(() => {
    init()
  }, [init])

  const navigateToCards = (groupId: number) =>
    navigate(`/groups/${groupId}/cards`)

  // Le store gère déjà ses erreurs (state.error)
  const createGroup = async (name: string) => {
    await insertGroup(name)
  }

  const removeGroup = async (groupId: number) => {
    await deleteGroup(groupId)
  }

  const renderContent = () => {
    if (!isLoaded) {
      return <Text color="gray">Chargement…</Text>
    }

    if (error) {
      return (
        <Flex
          align="center"
          justify="center"
          p="4"
          style={{
            background: 'var(--red-a3)',
            border: '1px solid var(--red-a6)',
            borderRadius: 'var(--radius-4)',
          }}
        >
          <Text color="red">Erreur : {error}</Text>
        </Flex>
      )
    }

    if (groups.length === 0) {
      return (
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
          <FaFolder color="var(--gray-8)" size={48} />
          <Text size="5" weight="medium">Aucun groupe</Text>
          <Text color="gray" size="2">
            Créez votre premier groupe avec le champ ci-dessous.
          </Text>
        </Flex>
      )
    }

    return (
      <Grid columns={{ initial: '2', sm: '3', md: '4', lg: '5' }} gap="4">
        {groups.map(group => (
          <ContextMenuWrapper
            key={group.id}
            trigger={
              <div>
                <button
                  className="group w-full cursor-pointer transition-all duration-150 hover:-translate-y-0.5"
                  onClick={() => navigateToCards(group.id)}
                  style={{
                    background: 'var(--gray-a2)',
                    border: '1px solid var(--gray-a5)',
                    borderRadius: 'var(--radius-4)',
                    boxShadow: 'var(--shadow-2)',
                    color: 'inherit',
                    padding: 'var(--space-4)',
                  }}
                  type="button"
                >
                  <Flex align="center" direction="column" gap="3">
                    <FaFolder color="var(--accent-9)" size={64} />

                    <Text
                      size="3"
                      style={{
                        maxWidth: '100%',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                      weight="medium"
                    >
                      {group.name}
                    </Text>

                    <Badge radius="full" variant="soft">
                      {group.cards?.length ?? 0}{' '}
                      {(group.cards?.length ?? 0) === 1 ? 'card' : 'cards'}
                    </Badge>
                  </Flex>
                </button>
              </div>
            }
          >
            <ContextMenuItem
              onClickFunction={() => removeGroup(group.id)}
              title="Delete"
            />
          </ContextMenuWrapper>
        ))}
      </Grid>
    )
  }

  return (
    <Box px="5" py="5" style={{ paddingBottom: 100 }}>
      {/* En-tête */}
      <Flex align="center" gap="3" mb="5">
        <Heading size="6">Groupes</Heading>
        {isLoaded && !error && (
          <Badge radius="full" size="2" variant="soft">
            {groups.length}
          </Badge>
        )}
      </Flex>

      {renderContent()}

      {/* Barre de création flottante */}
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
        <Creator create={createGroup} placeholder="Group Name" />
      </Flex>
    </Box>
  )
}
