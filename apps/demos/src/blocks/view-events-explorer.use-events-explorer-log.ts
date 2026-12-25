import type { FilterMenuValue } from '@aziontech/ui/filter-menu'
import { computed, type ComputedRef, type Ref, type ShallowRef, shallowRef, watch } from 'vue'

import {
  eventLevelOptions,
  eventPeriodsOf,
  type EventRow,
  eventSourceOptionsOf,
  eventSourcesOf,
  fieldValueCounts,
  type FilterField,
  matchPeriod,
  searchEvents
} from './view-events-explorer.event-log'
import type { EventsExplorerCopy } from './view-events-explorer.events-explorer-copy'
import type { UseEventsExplorerFormatReturn } from './view-events-explorer.use-events-explorer-format'
import type {
  EventsExplorerEvent,
  EventsExplorerField,
  EventsExplorerFieldCategory,
  EventsExplorerFilters,
  EventsExplorerProps
} from './view-events-explorer.vue'

/** The models the log reads and writes. */
export interface EventsExplorerLogModels {
  /** Applied values per filter field. */
  filters: Ref<EventsExplorerFilters>
  /** Values that hide an event. */
  exclusions: Ref<EventsExplorerFilters>
  /** The search text. */
  search: Ref<string>
  /** The page of the table. */
  page: Ref<number>
}

/** The events, the fields and the filters of the log. */
export interface UseEventsExplorerLogReturn {
  /** The moment relative periods end at. */
  nowDate: ComputedRef<Date>
  /** Every field, in order. */
  eventFields: ComputedRef<EventsExplorerField[]>
  /** The categories of the fields panel. */
  eventFieldCategories: ComputedRef<EventsExplorerFieldCategory[]>
  /** Fields that always show. */
  coreFields: ComputedRef<EventsExplorerField[]>
  /** Fields the panel can show or hide. */
  optionalFields: ComputedRef<EventsExplorerField[]>
  /** Finds a field by id. */
  eventField: (id: string) => EventsExplorerField | undefined
  /** The sample is still loading; the block shows its loading state meanwhile. */
  samplePending: ComputedRef<boolean>
  /** The events given, or the sample. */
  sourceEvents: ComputedRef<EventsExplorerEvent[]>
  /** The events that match the filters, the exclusions, the match test and the search. */
  matchedEvents: ComputedRef<EventRow[]>
  /** The server pages the events. */
  serverMode: ComputedRef<boolean>
  /** The match test rejects an event of the period, so it narrows the log like a filter. */
  matchNarrows: ComputedRef<boolean>
}

type Sample = typeof import('./view-events-explorer.sample')

const sampleOf = (props: EventsExplorerProps) => {
  const sample = shallowRef<Sample>()
  if (props.events === undefined || props.fields === undefined)
    import('./view-events-explorer.sample').then((module) => (sample.value = module))
  const samplePending = computed(() => props.events === undefined && !sample.value)
  const mountedAt = new Date()
  const nowDate = computed(
    () =>
      props.now ?? (props.events === undefined ? sample.value?.sampleNow : undefined) ?? mountedAt
  )
  return { sample, samplePending, nowDate }
}

const fieldsOf = (props: EventsExplorerProps, sample: ShallowRef<Sample | undefined>) => {
  const eventFields = computed(() => props.fields ?? sample.value?.sampleFields ?? [])
  const eventFieldCategories = computed<EventsExplorerFieldCategory[]>(() => {
    if (props.categories) return props.categories
    if (!props.fields) return sample.value?.sampleCategories ?? []
    const ids = [...new Set(props.fields.map((field) => field.category ?? ''))].filter(Boolean)
    return ids.map((category) => ({ label: category, id: category }))
  })
  const coreFields = computed(() => eventFields.value.filter((field) => field.core))
  const optionalFields = computed(() => eventFields.value.filter((field) => !field.core))
  const eventField = (id: string) => eventFields.value.find((field) => field.id === id)
  return { eventFields, eventFieldCategories, coreFields, optionalFields, eventField }
}

const baseFilterFieldsOf = (
  nowDate: ComputedRef<Date>,
  format: UseEventsExplorerFormatReturn,
  copy: EventsExplorerCopy
): FilterField[] => [
  {
    label: copy.periodField,
    id: 'period',
    kind: 'range',
    options: eventPeriodsOf(copy),
    formatValue: format.formatPeriod,
    match: (event, values) => matchPeriod(event.at, values, nowDate.value)
  },
  {
    label: copy.sourceField,
    id: 'source',
    kind: 'options',
    options: eventSourceOptionsOf(copy),
    match: (event, values) => values.includes(event.source)
  },
  {
    label: copy.levelField,
    id: 'level',
    kind: 'options',
    options: eventLevelOptions,
    match: (event, values) => values.includes(event.level)
  }
]

const filterFieldsOf = (
  filters: Ref<EventsExplorerFilters>,
  eventRows: ComputedRef<EventRow[]>,
  eventField: (id: string) => EventsExplorerField | undefined,
  nowDate: ComputedRef<Date>,
  format: UseEventsExplorerFormatReturn,
  copy: () => EventsExplorerCopy
) => {
  const baseFilterFields = computed(() => baseFilterFieldsOf(nowDate, format, copy()))
  const baseFilterIds = new Set(['period', 'source', 'level'])

  const activeFieldIds = computed(() =>
    Object.keys(filters.value).filter(
      (id) => !baseFilterIds.has(id) && Boolean(filters.value[id]?.length)
    )
  )

  const filterFields = computed<FilterField[]>(() => [
    ...baseFilterFields.value,
    ...activeFieldIds.value.map((id): FilterField => {
      const field = eventField(id)
      return {
        id,
        label: field?.label ?? id,
        kind: 'options',
        options: fieldValueCounts(eventRows.value, id).map(({ value }) => ({
          value,
          label: format.formatEventValue(field, value)
        })),
        match: (event: EventRow, values: readonly unknown[]) => values.includes(event[id])
      }
    })
  ])

  return { filterFields }
}

const rowsOf = (
  props: EventsExplorerProps,
  format: UseEventsExplorerFormatReturn,
  sample: ShallowRef<Sample | undefined>,
  copy: () => EventsExplorerCopy
) => {
  const serverMode = computed(() => props.total !== undefined)
  const sourceEvents = computed<EventsExplorerEvent[]>(
    () => props.events ?? (props.loading || props.error ? [] : (sample.value?.sampleEvents ?? []))
  )
  const eventRows = computed<EventRow[]>(() => {
    const sources = eventSourcesOf(copy())
    return sourceEvents.value.map((event) => ({
      ...event,
      time: format.formatEventTime(event.at),
      sourceLabel: sources[event.source] ?? event.source
    }))
  })
  return { serverMode, sourceEvents, eventRows }
}

export function useEventsExplorerLog(
  props: EventsExplorerProps,
  models: EventsExplorerLogModels,
  format: UseEventsExplorerFormatReturn,
  copy: () => EventsExplorerCopy
): UseEventsExplorerLogReturn {
  const { filters, exclusions, search, page } = models
  const { sample, samplePending, nowDate } = sampleOf(props)
  const fields = fieldsOf(props, sample)
  const { eventFields, eventField } = fields

  const { serverMode, sourceEvents, eventRows } = rowsOf(props, format, sample, copy)

  const { filterFields } = filterFieldsOf(filters, eventRows, eventField, nowDate, format, copy)

  const passesFilters = (event: EventRow) =>
    filterFields.value.every((field) => {
      const values = filters.value[field.id]
      if (!values?.length) return true
      return field.match(event, values)
    })

  const filteredEvents = computed(() =>
    eventRows.value.filter(
      (event) =>
        passesFilters(event) &&
        Object.entries(exclusions.value).every(
          ([id, values]) => !values.includes(event[id] as FilterMenuValue)
        ) &&
        (!props.match || props.match(event))
    )
  )

  const matchNarrows = computed(
    () =>
      !serverMode.value &&
      eventRows.value.some(
        (event) =>
          matchPeriod(event.at, filters.value.period ?? [], nowDate.value) &&
          props.match?.(event) === false
      )
  )

  watch([filters, exclusions], () => {
    page.value = 1
  })

  const matchedEvents = computed(() =>
    serverMode.value
      ? eventRows.value
      : searchEvents(filteredEvents.value, search.value, eventFields.value)
  )

  watch(search, () => {
    page.value = 1
  })

  return {
    nowDate,
    samplePending,
    ...fields,
    sourceEvents,
    matchedEvents,
    serverMode,
    matchNarrows
  }
}
