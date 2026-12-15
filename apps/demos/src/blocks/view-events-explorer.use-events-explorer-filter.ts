import type { FilterMenuValue } from '@aziontech/ui/filter-menu'
import type {
  FilteringProperty,
  PropertyFilterOperator,
  PropertyFilterQuery
} from '@aziontech/ui/use-collection'
import { computed, type ComputedRef, type Ref, type WritableComputedRef } from 'vue'

import { modelsOfQuery, queryOfModels } from './view-events-explorer.event-filter-query'
import {
  eventLevelOptions,
  type EventRow,
  eventSourceOptionsOf,
  fieldValueCounts
} from './view-events-explorer.event-log'
import type { EventsExplorerCopy } from './view-events-explorer.events-explorer-copy'
import type { UseEventsExplorerFormatReturn } from './view-events-explorer.use-events-explorer-format'
import type {
  EventsExplorerEvent,
  EventsExplorerField,
  EventsExplorerFilters
} from './view-events-explorer.vue'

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

function filterPropertiesOf(
  rows: EventRow[],
  eventFields: EventsExplorerField[],
  format: UseEventsExplorerFormatReturn,
  copy: EventsExplorerCopy
): FilteringProperty[] {
  const base: FilteringProperty[] = [
    {
      key: 'source',
      label: copy.sourceField,
      operators: OPERATORS,
      options: eventSourceOptionsOf(copy)
    },
    { key: 'level', label: copy.levelField, operators: OPERATORS, options: eventLevelOptions }
  ]
  const baseKeys = new Set(base.map((property) => property.key))
  const fields = eventFields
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
}

export function useEventsExplorerFilter(
  models: EventsExplorerFilterModels,
  eventFields: ComputedRef<EventsExplorerField[]>,
  sourceEvents: ComputedRef<EventsExplorerEvent[]>,
  format: UseEventsExplorerFormatReturn,
  copy: () => EventsExplorerCopy
): UseEventsExplorerFilterReturn {
  const { filters, exclusions, search } = models

  const properties = computed(() =>
    filterPropertiesOf(sourceEvents.value as EventRow[], eventFields.value, format, copy())
  )

  const valueOf = (id: string, text: string): FilterMenuValue => {
    const held = sourceEvents.value.find((event) => event[id] !== undefined && event[id] !== null)
    return typeof held?.[id] === 'number' && text.trim() !== '' && !Number.isNaN(Number(text))
      ? Number(text)
      : text
  }

  const query = computed<PropertyFilterQuery>({
    get: () =>
      queryOfModels({
        filters: filters.value,
        exclusions: exclusions.value,
        search: search.value
      }),
    set: (next) => {
      const parsed = modelsOfQuery(next, filters.value.period, valueOf)
      filters.value = parsed.filters
      exclusions.value = parsed.exclusions
      search.value = parsed.search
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
