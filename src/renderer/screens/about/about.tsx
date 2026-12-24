import { useEffect, useState } from 'react'
import {
  Avatar,
  Badge,
  Button,
  Card,
  Flex,
  Heading,
  Separator,
  Text,
} from '@radix-ui/themes'
import { FaLinkedin } from 'react-icons/fa'

const LINKEDIN_URL = 'https://www.linkedin.com/in/azimsaibou/'
const BIBLE_URL =
  'https://www.biblegateway.com/passage/?search=Jean%201&version=LSG'
const AVATAR_URL =
  'https://drive.google.com/thumbnail?id=1rtr_cAkHYQ1vKwDA2JmoFa9oUf8ywaF2&sz=s4000'

const openExternal = (url: string) => window.App.openExternal(url)

export function AboutScreen() {
  const [name, setName] = useState('')
  const [version, setVersion] = useState('')

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const [n, v] = await Promise.all([
          window.App.getName(),
          window.App.getVersion(),
        ])
        if (cancelled) return
        setName(n)
        setVersion(v)
      } catch (err) {
        console.error('About: échec de lecture des infos app', err)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <Flex
      align="center"
      direction="column"
      gap="4"
      p="5"
      style={{ textAlign: 'center' }}
    >
      {/* App */}
      <Flex align="center" direction="column" gap="1">
        <Heading size="6">{name || 'Kuizz'}</Heading>
        <Badge radius="full" variant="soft">
          Version {version || '…'}
        </Badge>
      </Flex>

      <Separator size="4" />

      {/* Profil */}
      <Card style={{ width: '100%' }}>
        <Flex align="center" direction="column" gap="3" p="2">
          <Avatar
            fallback="AS"
            radius="full"
            size="6"
            src={AVATAR_URL}
            variant="solid"
          />

          <Flex align="center" direction="column" gap="1">
            <Heading size="4">Azim Saïbou</Heading>
            <Text color="gray" size="2">
              Concepteur et développeur
            </Text>
          </Flex>

          <Button
            onClick={() => openExternal(LINKEDIN_URL)}
            size="2"
            variant="soft"
          >
            <FaLinkedin />
            LinkedIn
          </Button>
        </Flex>
      </Card>

      {/* Dédicace */}
      <Flex direction="column" gap="1">
        <Text color="gray" size="2">
          Pensé et réalisé par Azim Saïbou, par l'aide et le guide ultime de
          notre Seigneur et Sauveur,{' '}
          <a
            href={BIBLE_URL}
            onClick={e => {
              e.preventDefault()
              openExternal(BIBLE_URL)
            }}
            style={{ fontWeight: 'bold' }}
          >
            Jésus-Christ
          </a>
          .
        </Text>
        <Text color="gray" size="2">
          Que toute la gloire lui revienne. Amen !
        </Text>
      </Flex>

      <Text color="gray" size="1">
        © 2026
      </Text>
    </Flex>
  )
}
