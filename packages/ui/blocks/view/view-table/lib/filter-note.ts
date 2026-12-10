import type { FilteringProperty } from '@aziontech/ui/use-collection'

type FormatList = (items: string[], options?: Intl.ListFormatOptions) => string

export function filterableProperties(
  properties: FilteringProperty[],
  keys: string[] | undefined
): FilteringProperty[] {
  return keys ? properties.filter((property) => keys.includes(property.key)) : properties
}

export function filterNote(
  properties: FilteringProperty[],
  keys: string[] | undefined,
  formatList: FormatList
): string {
  if (!keys) return ''
  const labels = (list: FilteringProperty[]) => list.map((property) => property.label)
  const left = properties.filter((property) => !keys.includes(property.key))
  if (!left.length) return ''
  const kept = filterableProperties(properties, keys)
  const missing = `${formatList(labels(left), { type: 'conjunction' })} can't be filtered on this list.`
  if (!kept.length) return `${missing} Search by text instead.`
  return `${missing} Filter by ${formatList(labels(kept), { type: 'disjunction' })}.`
}
