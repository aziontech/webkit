import type { ChartColor } from '@aziontech/ui/chart'
import type { FilterMenuRange, FilterMenuValue } from '@aziontech/ui/filter-menu'
import type { TagSeverity } from '@aziontech/ui/tag'

import type { EventsExplorerCopy } from './view-events-explorer.events-explorer-copy'
import type {
  EventsExplorerBucket,
  EventsExplorerEvent,
  EventsExplorerField,
  EventsExplorerStatusClass,
  EventsExplorerSummary
} from './view-events-explorer.vue'

/** An event as the log shows it, with its written time and its heading, the method and path. */
export type EventRow = EventsExplorerEvent & { time: string; heading: string }

/** One value of a filter field. */
export interface FilterOption {
  /** The value a filter applies. */
  value: FilterMenuValue
  /** The value as written. */
  label: string
  /** Opens the menu's own range picker instead of applying a value. */
  custom?: boolean
}

/** One field the log can be filtered by. */
export interface FilterField {
  /** Label of the field. */
  label: string
  /** Key of the field. */
  id: string
  /** A time range or a list of values. */
  kind: 'range' | 'options'
  /** The values offered. */
  options: FilterOption[]
  /** Writes an applied value. */
  formatValue?: (value: FilterMenuValue) => string
  /** Tests an event against the applied values. */
  match: (event: EventRow, values: FilterMenuValue[]) => boolean
}

export const eventDefaultFieldsOf = (copy: EventsExplorerCopy): EventsExplorerField[] => [
  { id: 'time', label: copy.timeField, core: true, minWidth: 152, mono: true },
  { id: 'status', label: copy.statusField, core: true, align: 'end', minWidth: 72, mono: true },
  { id: 'remoteAddress', label: copy.addressField, minWidth: 168, mono: true },
  { id: 'requestMethod', label: copy.methodField, core: true, minWidth: 88, mono: true },
  {
    id: 'requestUri',
    label: copy.pathField,
    core: true,
    principal: true,
    minWidth: 200,
    mono: true
  },
  { id: 'host', label: copy.hostField, minWidth: 176, mono: true }
]

const statusClasses: EventsExplorerStatusClass[] = ['5xx', '4xx', '3xx', '2xx', 'none']

export const statusClassOf = (status: unknown): EventsExplorerStatusClass => {
  const code = Number(status)
  return statusClasses.find((group) => Number(group[0]) === Math.floor(code / 100)) ?? 'none'
}

export const statusColors: Record<EventsExplorerStatusClass, ChartColor> = {
  '5xx': 'severity-critical',
  '4xx': 'severity-medium',
  '3xx': 'severity-info',
  '2xx': 'severity-low',
  none: 'other'
}

export const statusClassesIn = (buckets: EventsExplorerBucket[]) =>
  statusClasses.filter(
    (group) => group !== 'none' || buckets.some((bucket) => bucket.statuses.none)
  )

export const eventPeriodsOf = (copy: EventsExplorerCopy): FilterOption[] => [
  { value: '15m', label: copy.period15m },
  { value: '1h', label: copy.period1h },
  { value: '6h', label: copy.period6h },
  { value: '24h', label: copy.period24h },
  { value: 'custom', label: copy.periodCustom, custom: true }
]

export const fullWindowMinutes = 1440

export const defaultPeriod = '15m'

const periodMinutes: Record<string, number> = {
  '15m': 15,
  '1h': 60,
  '6h': 360,
  '24h': fullWindowMinutes
}

export const isDate = (value: unknown): value is Date =>
  value instanceof Date && !Number.isNaN(value.getTime())

const endOfRange = (end: Date) => {
  const midnight =
    end.getHours() === 0 &&
    end.getMinutes() === 0 &&
    end.getSeconds() === 0 &&
    end.getMilliseconds() === 0
  return midnight
    ? new Date(end.getFullYear(), end.getMonth(), end.getDate(), 23, 59, 59, 999)
    : end
}

const withinRange = (date: Date, range: FilterMenuRange | null) => {
  if (!range) return true
  const { start, end } = range
  if (!start && !end) return true
  if (!isDate(date)) return false
  if (start && date.getTime() < start.getTime()) return false
  return !end || date.getTime() <= endOfRange(end).getTime()
}

export const periodRange = (value: FilterMenuValue, now: Date): FilterMenuRange => {
  if (value && typeof value === 'object') {
    return { start: value.start ?? null, end: value.end ?? now }
  }
  const minutes = periodMinutes[value] ?? fullWindowMinutes
  return { start: new Date(now.getTime() - minutes * 60000), end: now }
}

export const matchPeriod = (date: Date, values: FilterMenuValue[], now: Date) => {
  const period = values?.[0] || defaultPeriod
  if (period === 'custom' || !isDate(date)) return true
  return withinRange(date, periodRange(period, now))
}

const isBlank = (value: unknown) => value === undefined || value === null || value === ''

export const sameValue = (a: unknown, b: unknown) => a === b || String(a) === String(b)

export const holdsValue = (values: readonly unknown[], value: unknown) =>
  values.some((held) => sameValue(held, value))

export const hasEventValue = (event: EventsExplorerEvent, id: string) => !isBlank(event[id])

export const searchEvents = (list: EventRow[], term: string, fields: EventsExplorerField[]) => {
  const words = term.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return list
  return list.filter((event) => {
    const values = fields
      .map((field) => event[field.id])
      .filter((value) => !isBlank(value))
      .map((value) => String(value).toLowerCase())
    return words.every((word) => values.some((value) => value.includes(word)))
  })
}

export const fieldValueCounts = (list: EventRow[], id: string) => {
  const counts = new Map<FilterMenuValue, number>()
  for (const event of list) {
    const value = event[id] as FilterMenuValue | undefined | null
    if (value === undefined || value === null || value === '') continue
    counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  return [...counts.entries()]
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count)
}

export const countFieldValues = (list: EventRow[], id: string) => {
  const values = new Set<unknown>()
  for (const event of list) {
    const value = event[id]
    if (!isBlank(value)) values.add(value)
  }
  return values.size
}

const bucketCountFor = (windowMinutes: number) => {
  if (windowMinutes <= 15) return 15
  if (windowMinutes <= 60) return 20
  return 32
}

export const eventBuckets = (
  list: EventRow[],
  range: FilterMenuRange | null,
  now: Date
): EventsExplorerBucket[] => {
  const end = (range?.end ?? now).getTime()
  const start = (range?.start ?? new Date(end - fullWindowMinutes * 60000)).getTime()
  const span = Math.max(1, end - start)
  const bars = bucketCountFor(span / 60000)
  const width = span / bars
  const result = Array.from({ length: bars }, (_, index): EventsExplorerBucket => ({
    at: new Date(start + index * width),
    end: new Date(start + (index + 1) * width),
    total: 0,
    statuses: {}
  }))
  for (const event of list) {
    if (!isDate(event.at)) continue
    const offset = event.at.getTime() - start
    if (offset < 0 || offset > span) continue
    const bucket = result[Math.min(bars - 1, Math.floor(offset / width))]
    if (!bucket) continue
    bucket.total += 1
    const group = statusClassOf(event.status)
    bucket.statuses[group] = (bucket.statuses[group] ?? 0) + 1
  }
  return result
}

export const eventSummary = (list: EventRow[]): EventsExplorerSummary => {
  const errors = list.filter((event) => statusClassOf(event.status) === '5xx').length
  const times = list
    .map((event) => event.requestTime)
    .filter((value): value is number => typeof value === 'number')
  return {
    total: list.length,
    errors,
    avgRequestTimeMs: times.length
      ? Math.round((times.reduce((sum, value) => sum + value, 0) / times.length) * 1000)
      : null
  }
}

export const canFilterField = (field: EventsExplorerField) => field.id !== 'time'

export const formatFieldValue = (
  field: EventsExplorerField | undefined,
  value: unknown,
  formatNumber: (value: number) => string
) => {
  if (isBlank(value)) return '—'
  if (typeof value !== 'number' || !field?.format) return String(value)
  return field.format === 'number'
    ? formatNumber(value)
    : `${formatNumber(Math.round(value * 1000))} ms`
}

const statusSeverities: Record<EventsExplorerStatusClass, TagSeverity> = {
  '5xx': 'danger',
  '4xx': 'warning',
  '3xx': 'neutral',
  '2xx': 'success',
  none: 'neutral'
}

export const statusSeverity = (status: unknown) => statusSeverities[statusClassOf(status)]

export const eventHeadingOf = (event: EventsExplorerEvent, fields: EventsExplorerField[]) => {
  const principal = fields.find((field) => field.principal)?.id ?? 'requestUri'
  return [event.requestMethod, event[principal]].filter((part) => !isBlank(part)).join(' ')
}
