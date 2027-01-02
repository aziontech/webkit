import { format, messages as t } from './i18n.ts'
import type { ComponentChannel } from './types.ts'

export interface AvailableWay {
  value: ComponentChannel
  label: string
  phrase: string
}

const WAYS: ComponentChannel[] = ['app', 'chat', 'docs', 'site']

const WAY_COPY = {
  app: { label: t.availableInApp, phrase: t.availableInAppPhrase },
  chat: { label: t.availableInChat, phrase: t.availableInChatPhrase },
  docs: { label: t.availableInDocs, phrase: t.availableInDocsPhrase },
  site: { label: t.availableInSite, phrase: t.availableInSitePhrase }
} as const satisfies Record<ComponentChannel, { label: string; phrase: string }>

export function availableWays(
  channels: readonly ComponentChannel[],
  generative: boolean
): AvailableWay[] {
  return WAYS.filter(
    (way) => (way === 'app' || channels.includes(way)) && (way !== 'chat' || generative)
  ).map((way) => ({ value: way, ...WAY_COPY[way] }))
}

export function availableHint(component: string, ways: readonly AvailableWay[]): string {
  const sentence = format(t.availableInHint, {
    component,
    ways: new Intl.ListFormat('en', { type: 'disjunction' }).format(ways.map((way) => way.phrase))
  })
  return ways.length > 1 ? `${sentence} ${t.availableInHintSame}` : sentence
}
