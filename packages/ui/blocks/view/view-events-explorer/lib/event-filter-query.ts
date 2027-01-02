import type { FilterMenuValue } from '@aziontech/ui/filter-menu'
import type {
  PropertyFilterOperator,
  PropertyFilterQuery,
  PropertyFilterToken
} from '@aziontech/ui/use-collection'

import type { EventsExplorerFilters } from '../view-events-explorer.vue'

export interface EventFilterModels {
  filters: EventsExplorerFilters
  exclusions: EventsExplorerFilters
  search: string
}

const tokensOf = (model: EventsExplorerFilters, operator: PropertyFilterOperator) =>
  Object.entries(model).flatMap(([id, values]) =>
    id === 'period'
      ? []
      : (values ?? []).map((value): PropertyFilterToken => ({
          propertyKey: id,
          operator,
          value: String(value)
        }))
  )

const byField = (tokens: PropertyFilterToken[]) => {
  const groups = new Map<string, PropertyFilterToken[]>()
  for (const token of tokens) {
    const key = token.propertyKey ?? ''
    groups.set(key, [...(groups.get(key) ?? []), token])
  }
  return [...groups.values()]
}

export function queryOfModels({
  filters,
  exclusions,
  search
}: EventFilterModels): PropertyFilterQuery {
  const fieldTokens = byField(tokensOf(filters, '='))
  const words = search.trim()
  return {
    tokens: [
      ...fieldTokens.filter((tokens) => tokens.length === 1).flat(),
      ...tokensOf(exclusions, '!='),
      ...(words ? [{ operator: ':' as const, value: words }] : [])
    ],
    operation: 'and',
    groups: fieldTokens
      .filter((tokens) => tokens.length > 1)
      .map((tokens) => ({ tokens, operation: 'or' as const }))
  }
}

export function modelsOfQuery(
  query: PropertyFilterQuery,
  period: EventsExplorerFilters['period'] | undefined,
  valueOf: (id: string, text: string) => FilterMenuValue
): EventFilterModels {
  const filters: EventsExplorerFilters = period ? { period } : {}
  const exclusions: EventsExplorerFilters = {}
  const words: string[] = []
  for (const token of [...query.tokens, ...(query.groups ?? []).flatMap((group) => group.tokens)]) {
    if (!token.propertyKey) {
      if (token.operator === ':' && token.value.trim()) words.push(token.value.trim())
      continue
    }
    const target = token.operator === '!=' ? exclusions : filters
    target[token.propertyKey] = [
      ...(target[token.propertyKey] ?? []),
      valueOf(token.propertyKey, token.value)
    ]
  }
  return { filters, exclusions, search: words.join(' ') }
}
