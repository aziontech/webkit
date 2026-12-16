import type { ConversationHistoryItem } from './types'

export interface RowDescribedByFacts {
  item: ConversationHistoryItem
  own: boolean
  metaSlot: boolean
  age: boolean
}

const hasActivity = (item: ConversationHistoryItem): boolean =>
  item.status === 'running' || item.status === 'error'

const ownParts = (item: ConversationHistoryItem, own: boolean): string[] => {
  if (!own) return []
  return [
    item.tag ? 'tag' : '',
    item.branch ? 'branch-label' : '',
    item.branch ? 'branch' : '',
    item.description ? 'description' : ''
  ]
}

const metaParts = ({ item, metaSlot, age }: RowDescribedByFacts): string[] => {
  if (metaSlot) return ['meta']
  return [item.locked ? 'locked' : '', hasActivity(item) ? 'status' : '', age ? 'age' : '']
}

export function rowDescribedBy(uid: string, facts: RowDescribedByFacts): string | undefined {
  const ids = [...ownParts(facts.item, facts.own), ...metaParts(facts)]
    .filter(Boolean)
    .map((part) => `${uid}-${part}`)
  return ids.length ? ids.join(' ') : undefined
}
