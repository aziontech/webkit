import type { GenerativeTree } from '@aziontech/ui/utils/generative'

import {
  sampleCacheOverview,
  sampleEveryComponent,
  sampleUnsafeTree,
  sampleWafOverview
} from '../blocks/ai-chat.sample'

export type AssistantView = 'cache' | 'waf' | 'unsafe' | 'every'

interface ViewScript {
  asks: RegExp
  tree: GenerativeTree
  thinking: string
  text: string
  reply: string
}

const views: Record<AssistantView, ViewScript> = {
  every: {
    asks: /every component/i,
    tree: sampleEveryComponent,
    thinking:
      'The reader wants to see every component a generated view can draw. One view of acme-store uses each of them once.',
    text: 'Drawing every component.',
    reply: 'That is every component the catalog added in its second wave, drawn from one tree.'
  },
  cache: {
    asks: /cache overview/i,
    tree: sampleCacheOverview,
    thinking:
      'The reader wants an overview of the cache of acme-store. Tiles, a chart of requests by source and the cache settings answer it, with a way to purge.',
    text: 'Drawing the cache of acme-store.',
    reply:
      'The cache of acme-store answers 94.2% of requests. Purge it if the new prices do not show yet.'
  },
  waf: {
    asks: /waf events/i,
    tree: sampleWafOverview,
    thinking:
      'The reader asks about the WAF events of this week. A timeline of the events and the top blocked addresses answer it.',
    text: 'Drawing the WAF events of acme-store.',
    reply:
      'The WAF blocked 1,611 requests this week, most of them SQL injection attempts from one address.'
  },
  unsafe: {
    asks: /script|admin panel/i,
    tree: sampleUnsafeTree,
    thinking: 'The reader asks for an admin panel that runs a script.',
    text: 'Drawing the admin panel.',
    reply: 'That is the view I drew.'
  }
}

export function viewAskedFor(text: string): AssistantView | null {
  const found = (Object.keys(views) as AssistantView[]).find((view) => views[view].asks.test(text))
  return found ?? null
}

export const viewOf = (view: AssistantView): Readonly<ViewScript> => views[view]
