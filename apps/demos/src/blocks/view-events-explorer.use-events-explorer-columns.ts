import type { TableColumn } from '@aziontech/ui/data-table'
import { computed, type ComputedRef, ref, watch } from 'vue'

import type { EventRow } from './view-events-explorer.event-log'
import type { EventsExplorerField } from './view-events-explorer.vue'

/** The columns of the log and the fields shown as columns. */
export interface UseEventsExplorerColumnsReturn {
  /** Ids of the optional fields shown as columns. */
  shownColumns: ComputedRef<string[]>
  /** Shows or hides the column of a field. */
  toggleColumn: (id: string) => void
  /** The columns of the table. */
  columns: ComputedRef<TableColumn[]>
  /** The shown fields without a cell of their own. */
  genericColumns: ComputedRef<EventsExplorerField[]>
  /** Every field shown, the columns of the CSV file. */
  shownFields: ComputedRef<EventsExplorerField[]>
}

/** The fields the columns read. */
export interface EventsExplorerColumnSource {
  /** Every field, in order. */
  eventFields: ComputedRef<EventsExplorerField[]>
  /** Fields the panel can show or hide. */
  optionalFields: ComputedRef<EventsExplorerField[]>
  /** Finds a field by id. */
  eventField: (id: string) => EventsExplorerField | undefined
  /** The matching events; a narrow log takes its column widths from their values. */
  matchedEvents: ComputedRef<EventRow[]>
}

const customCellFields = ['status', 'time']

const firstShown = ['remoteAddress', 'host', 'geolocCountryName', 'requestTime']

const frozenWidths: Record<string, number> = { time: 96, status: 64 }

const characterWidth = 7.5
const cellPadding = 24
const longestColumn = 480

const contentWidthOf = (events: EventRow[], id: string) => {
  const longest = events.reduce((most, event) => Math.max(most, String(event[id] ?? '').length), 0)
  return Math.min(longestColumn, Math.ceil(longest * characterWidth) + cellPadding)
}

const toColumn = (field: EventsExplorerField): TableColumn => ({
  ...(field.id === 'time' ? { id: 'time', accessorKey: 'at' } : { accessorKey: field.id }),
  header: field.label,
  sortable: true,
  ...(field.principal ? { principal: true } : {}),
  ...(field.grow ? { grow: field.grow } : {}),
  ...(field.minWidth ? { minWidth: field.minWidth } : {}),
  ...(field.align ? { align: field.align } : {})
})

export function useEventsExplorerColumns(
  source: EventsExplorerColumnSource,
  compactLog: ComputedRef<boolean>
): UseEventsExplorerColumnsReturn {
  const { eventFields, optionalFields, eventField, matchedEvents } = source

  const defaultColumns = () => {
    const known = firstShown.filter((id) => eventField(id))
    return known.length ? known : optionalFields.value.slice(0, 2).map((field) => field.id)
  }

  const shown = ref(defaultColumns())

  watch(
    () => eventFields.value.map((field) => field.id).join(' '),
    () => {
      shown.value = defaultColumns()
    }
  )

  const toggleColumn = (id: string) => {
    shown.value = shown.value.includes(id)
      ? shown.value.filter((column) => column !== id)
      : [...shown.value, id]
  }

  const shownFields = computed(() =>
    eventFields.value.filter((field) => field.core || shown.value.includes(field.id))
  )

  const columnOf = (field: EventsExplorerField): TableColumn => {
    const column = toColumn(field)
    if (!compactLog.value) return column
    const width = frozenWidths[field.id]
    return {
      ...column,
      align: width ? 'start' : column.align,
      minWidth: Math.max(field.minWidth ?? 0, contentWidthOf(matchedEvents.value, field.id)),
      resizable: false,
      sortable: field.id === 'time',
      ...(width ? { frozen: 'start', width } : {})
    }
  }

  const columns = computed<TableColumn[]>(() => [
    {
      id: 'detail',
      header: '',
      width: compactLog.value ? 36 : 52,
      align: 'center',
      hideable: false,
      resizable: false,
      ...(compactLog.value ? { frozen: 'start' as const } : {})
    },
    ...shownFields.value.map(columnOf)
  ])

  const genericColumns = computed(() =>
    shownFields.value.filter((field) => !customCellFields.includes(field.id))
  )

  return {
    shownColumns: computed(() => shown.value),
    toggleColumn,
    columns,
    genericColumns,
    shownFields
  }
}
