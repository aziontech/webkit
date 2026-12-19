import type { AttributeEditorJoin } from '../types'
import type { AttributeEditorKeys } from './rows'

export const ATTRIBUTE_EDITOR_JOINS: AttributeEditorJoin[] = ['and', 'or']

export const joinIn = (item: object, joinKey: string): AttributeEditorJoin =>
  Reflect.get(item, joinKey) === 'or' ? 'or' : 'and'

export const fieldText = (item: object | undefined, key: string): string =>
  item ? String(Reflect.get(item, key) ?? '').trim() : ''

export function clearLeadJoins<TItem extends object>(
  groups: TItem[][],
  joinKey: string,
  keys: AttributeEditorKeys
): TItem[][] {
  return groups.map((group) => {
    const first = group[0]
    if (!first || Reflect.get(first, joinKey) == null) return group
    const cleared: TItem = { ...first, [joinKey]: null }
    keys.keep(cleared, first)
    const copy = [cleared, ...group.slice(1)]
    keys.keep(copy, group)
    return copy
  })
}
