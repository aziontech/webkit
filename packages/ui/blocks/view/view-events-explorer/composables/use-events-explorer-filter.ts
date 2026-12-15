import type { FilterMenuValue } from '@aziontech/ui/filter-menu'
import type {
  FilteringProperty,
  PropertyFilterOperator,
  PropertyFilterQuery,
  PropertyFilterToken
} from '@aziontech/ui/use-collection'
import { computed, type ComputedRef, type Ref, type WritableComputedRef } from 'vue'

import {
  eventLevelOptions,
  type EventRow,
  eventSourceOptionsOf,
  fieldValueCounts
} from '../lib/event-log'
import type { EventsExplorerCopy } from '../lib/events-explorer-copy'
import type {
  EventsExplorerEvent,
  EventsExplorerField,
  EventsExplorerFilters
} from '../view-events-explorer.vue'
import type { UseEventsExplorerFormatReturn } from './use-events-explorer-format'

/** The models the filter reads and writes. */
export interface EventsExplorerFilterModels {
  /** Applied values per filter field. */
  filters: Ref<EventsExplorerFilters>
  /** Values that hide an event. */
  exclusions: Ref<EventsExplorerFilters>
  /** The search text. */
  search: Ref<string>
}

/** The PropertyFilter query over the filters, the exclusions and the search. */
export interface UseEventsExplorerFilterReturn {
  /** The query the PropertyFilter binds. */
  query: WritableComputedRef<PropertyFilterQuery>
  /** The properties the PropertyFilter offers. */
  properties: ComputedRef<FilteringProperty[]>
  /** A filter, an exclusion or a search is set. */
  filtered: ComputedRef<boolean>
  /** Clears every filter but the period, every exclusion and the search. */
  clear: () => void
}

const OPERATORS: PropertyFilterOperator[] = ['=', '!=']
const HIDDEN_FIELDS = new Set(['time', 'sourceLabel'])
const MAX_OPTIONS = 25

export function useEventsExplorerFilter(
  models: EventsExplorerFilterModels,
  eventFields: ComputedRef<EventsExplorerField[]>,
  sourceEvents: ComputedRef<EventsExplorerEvent[]>,
  format: UseEventsExplorerFormatReturn,
  copy: () => EventsExplorerCopy
): UseEventsExplorerFilterReturn {
  const { filters, exclusions, search } = models

  const properties = computed<FilteringProperty[]>(() => {
    const rows = sourceEvents.value as EventRow[]
    const base: FilteringProperty[] = [
      {
        key: 'source',
        label: copy().sourceField,
        operators: OPERATORS,
        options: eventSourceOptionsOf(copy())
      },
      { key: 'level', label: copy().levelField, operators: OPERATORS, options: eventLevelOptions }
    ]
    const baseKeys = new Set(base.map((property) => property.key))
    const fields = eventFields.value
      .filter((field) => !HIDDEN_FIELDS.has(field.id) && !baseKeys.has(field.id))
      .map((field) => ({
        key: field.id,
        label: field.label,
        operators: OPERATORS,
        options: fieldValueCounts(rows, field.id)
          .slice(0, MAX_OPTIONS)
          .map(({ value, count }) => ({
            value: String(value),
            label: format.formatEventValue(field, value),
            count
          }))
      }))
    return [...base, ...fields]
  })

  const valueOf = (id: string, text: string): FilterMenuValue => {
    const held = sourceEvents.value.find((event) => event[id] !== undefined && event[id] !== null)
    return typeof held?.[id] === 'number' && text.trim() !== '' && !Number.isNaN(Number(text))
      ? Number(text)
      : text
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

  const anyOf = (tokens: PropertyFilterToken[]) => {
    const byField = new Map<string, PropertyFilterToken[]>()
    for (const token of tokens) {
      const key = token.propertyKey ?? ''
      byField.set(key, [...(byField.get(key) ?? []), token])
    }
    return [...byField.values()]
  }

  const query = computed<PropertyFilterQuery>({
    get: () => {
      const fieldTokens = anyOf(tokensOf(filters.value, '='))
      return {
        tokens: [
          ...fieldTokens.filter((tokens) => tokens.length === 1).flat(),
          ...tokensOf(exclusions.value, '!='),
          ...(search.value.trim() ? [{ operator: ':' as const, value: search.value.trim() }] : [])
        ],
        operation: 'and',
        groups: fieldTokens
          .filter((tokens) => tokens.length > 1)
          .map((tokens) => ({ tokens, operation: 'or' as const }))
      }
    },
    set: (next) => {
      const nextFilters: EventsExplorerFilters = filters.value.period
        ? { period: filters.value.period }
        : {}
      const nextExclusions: EventsExplorerFilters = {}
      const words: string[] = []
      for (const token of [
        ...next.tokens,
        ...(next.groups ?? []).flatMap((group) => group.tokens)
      ]) {
        if (!token.propertyKey) {
          if (token.operator === ':' && token.value.trim()) words.push(token.value.trim())
          continue
        }
        const target = token.operator === '!=' ? nextExclusions : nextFilters
        const value = valueOf(token.propertyKey, token.value)
        target[token.propertyKey] = [...(target[token.propertyKey] ?? []), value]
      }
      filters.value = nextFilters
      exclusions.value = nextExclusions
      search.value = words.join(' ')
    }
  })

  const filtered = computed(
    () => query.value.tokens.length > 0 || (query.value.groups ?? []).length > 0
  )

  const clear = () => {
    query.value = { tokens: [], operation: 'and' }
  }

  return { query, properties, filtered, clear }
}
