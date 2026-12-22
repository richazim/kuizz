import { Badge, Box, Flex, IconButton, Text, Tooltip } from '@radix-ui/themes'
import { FaPlay } from 'react-icons/fa'
import { MdOutlineEdit } from 'react-icons/md'
import useNavigateWithGoBack from 'renderer/hooks/custom/useNavigateWithGoBack'
import { chapters } from '../../../../db/schemas';
import { useGroupCardChapters } from 'renderer/hooks/useGroupCardChapters';
import { useGroupsData } from 'renderer/store/zustand/useGroupsData';

type CardProps = {
  groupId: number
  cardId: number
  title: string
}

export default function Card({ groupId, cardId, title }: CardProps) {
  const navigate = useNavigateWithGoBack(true)

  const groups = useGroupsData(s => s.groups);
  const chapters = groups.find((g) => g.id === groupId)
  ?.cards
  ?.find((c) => c.id === cardId)
  ?.chapters;

  const goToChapters = () => {
    navigate(`/groups/${groupId}/cards/${cardId}/chapters`)
  }

  const play = () => {
    // TODO: adapt to your play route / playParam
    // navigate(`/groups/${groupId}/cards/${cardId}/chapters`)
    if(chapters)
    navigate(`/groups/${groupId}/cards/${cardId}/chapters/${chapters[0]?.id}/${chapters.length}?play=1`)
  }

  return (
    <Flex
      align="center"
      className="group transition-all duration-150 hover:-translate-y-0.5"
      gap="3"
      justify="between"
      p="3"
      style={{
        background: 'var(--gray-a2)',
        border: '1px solid var(--gray-a5)',
        borderRadius: 'var(--radius-4)',
        boxShadow: 'var(--shadow-2)',
      }}
    >
      {/* Main clickable area */}
      <button
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
        onClick={goToChapters}
        style={{ background: 'none', border: 'none', color: 'inherit', padding: 0 }}
        type="button"
      >
        <Flex
          align="center"
          flexShrink="0"
          justify="center"
          style={{
            width: 44,
            height: 44,
            borderRadius: 'var(--radius-3)',
            background:
              'linear-gradient(135deg, var(--accent-9), var(--accent-11))',
            color: 'white',
            fontWeight: 700,
            letterSpacing: '0.03em',
          }}
        >
          {title.slice(0, 2).toUpperCase()}
        </Flex>

        <Text
          size="3"
          style={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
          weight="medium"
        >
          {title}
        </Text>
      </button>

      {/* Actions */}
      <Flex gap="2">
        <Tooltip content="Play">
          <IconButton aria-label="Play" onClick={play} radius="full" variant="soft">
            <FaPlay size={12} />
          </IconButton>
        </Tooltip>
        <Tooltip content="Edit">
          <IconButton
            aria-label="Edit"
            color="gray"
            onClick={goToChapters}
            radius="full"
            variant="soft"
          >
            <MdOutlineEdit size={16} />
          </IconButton>
        </Tooltip>
      </Flex>
    </Flex>
  )
}
