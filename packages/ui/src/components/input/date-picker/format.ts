import { intlLocale } from '../../../composables/use-translate'
import type { DatePickerDraft, DatePickerMode, DatePickerRange } from './injection-key'

export const startOfDay = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate())

export const endOfDay = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59)

export const sameDay = (a: Date | null | undefined, b: Date | null | undefined): boolean => {
  if (!a || !b) {
    return false
  }

  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export const asRange = (value: DatePickerDraft): DatePickerRange => {
  if (value && !(value instanceof Date)) {
    return value
  }

  return { start: null, end: null }
}

export const asSingle = (value: DatePickerDraft): Date | null =>
  value instanceof Date ? value : null

export const withTime = (date: Date, source: Date | null, isEnd: boolean): Date => {
  const hours = source ? source.getHours() : isEnd ? 23 : 0
  const minutes = source ? source.getMinutes() : isEnd ? 59 : 0

  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), hours, minutes)
}

const tzOption = (timezone: string): string | undefined => timezone || undefined

export const formatDate = (date: Date, timezone = '', locale = 'en-US'): string =>
  new Intl.DateTimeFormat(intlLocale(locale), {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: tzOption(timezone)
  }).format(date)

export const formatTime = (date: Date, timezone = '', locale = 'en-US'): string =>
  new Intl.DateTimeFormat(intlLocale(locale), {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: tzOption(timezone)
  }).format(date)

const monthDay = (date: Date, timezone = '', locale = 'en-US'): string =>
  new Intl.DateTimeFormat(intlLocale(locale), {
    month: 'short',
    day: 'numeric',
    timeZone: tzOption(timezone)
  }).format(date)

const monthYear = (date: Date, timezone = '', locale = 'en-US'): string =>
  new Intl.DateTimeFormat(intlLocale(locale), {
    month: 'long',
    year: 'numeric',
    timeZone: tzOption(timezone)
  }).format(date)

const labelClock = (date: Date, timezone = '', locale = 'en-US'): string =>
  new Intl.DateTimeFormat(intlLocale(locale), {
    hour: 'numeric',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: tzOption(timezone)
  })
    .format(date)
    .replace(/^0(?=\d)/, '')

const isDefaultStartTime = (date: Date): boolean => date.getHours() === 0 && date.getMinutes() === 0

const isDefaultEndTime = (date: Date): boolean => date.getHours() === 23 && date.getMinutes() === 59

const isWholeMonth = (start: Date, end: Date): boolean =>
  start.getFullYear() === end.getFullYear() &&
  start.getMonth() === end.getMonth() &&
  start.getDate() === 1 &&
  end.getDate() === new Date(end.getFullYear(), end.getMonth() + 1, 0).getDate() &&
  isDefaultStartTime(start) &&
  isDefaultEndTime(end)

/** Two days of one month in the locale's own order (`Oct 3 – 9`, `3 – 9 de out.`), with the dash spaced as in the other labels. */
const sameMonthRange = (start: Date, end: Date, timezone: string, locale: string): string =>
  new Intl.DateTimeFormat(intlLocale(locale), {
    month: 'short',
    day: 'numeric',
    timeZone: tzOption(timezone)
  })
    .formatRange(start, end)
    .replace(/\s*–\s*/, ' – ')

const closedRangeLabel = (
  s: Date,
  e: Date,
  startTime: string,
  endTime: string,
  timezone: string,
  locale: string
): string => {
  if (isWholeMonth(s, e)) {
    return monthYear(s, timezone, locale)
  }

  const sameYear = s.getFullYear() === e.getFullYear()
  const sameMonth = sameYear && s.getMonth() === e.getMonth()
  const hasTime = startTime !== '' || endTime !== ''

  if (sameDay(s, e) && hasTime) {
    return `${monthDay(s, timezone, locale)}, ${labelClock(s, timezone, locale)} – ${labelClock(e, timezone, locale)}`
  }
  if (sameMonth && !hasTime) {
    return sameMonthRange(s, e, timezone, locale)
  }
  if (sameYear) {
    return `${monthDay(s, timezone, locale)}${startTime} – ${monthDay(e, timezone, locale)}${endTime}`
  }

  return `${formatDate(s, timezone, locale)}${startTime} – ${formatDate(e, timezone, locale)}${endTime}`
}

const rangeLabel = (value: DatePickerDraft, timezone: string, locale: string): string => {
  const { start, end } = asRange(value)

  if (!start && !end) {
    return ''
  }

  const startTime =
    start && !isDefaultStartTime(start) ? `, ${labelClock(start, timezone, locale)}` : ''
  const endTime = end && !isDefaultEndTime(end) ? `, ${labelClock(end, timezone, locale)}` : ''

  if (start && !end) {
    return `${formatDate(start, timezone, locale)}${startTime} –`
  }
  if (!start && end) {
    return `– ${formatDate(end, timezone, locale)}${endTime}`
  }

  return closedRangeLabel(start as Date, end as Date, startTime, endTime, timezone, locale)
}

export const formatValueLabel = (
  value: DatePickerDraft,
  mode: DatePickerMode,
  timezone = '',
  locale = 'en-US'
): string => {
  if (mode === 'range') {
    return rangeLabel(value, timezone, locale)
  }
  const single = asSingle(value)
  if (!single) {
    return ''
  }
  const time = isDefaultStartTime(single) ? '' : `, ${labelClock(single, timezone, locale)}`
  return `${formatDate(single, timezone, locale)}${time}`
}

export const localTimezone = (): string => {
  try {
    return new Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  } catch {
    return 'UTC'
  }
}

export const cityName = (timezone: string): string =>
  timezone.split('/').pop()?.replace(/_/g, ' ') ?? timezone

const zoneFormatters = new Map<string, Intl.DateTimeFormat>()

/** One formatter per zone and name style for the whole page: the zone list labels about 420 zones. */
const zoneName = (timezone: string, style: 'longOffset' | 'short', reference: Date): string => {
  const key = `${timezone}|${style}`
  let formatter = zoneFormatters.get(key)
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: tzOption(timezone),
      timeZoneName: style
    })
    zoneFormatters.set(key, formatter)
  }
  return (
    formatter.formatToParts(reference).find((part) => part.type === 'timeZoneName')?.value ?? ''
  )
}

const offsetAndAbbr = (timezone: string): string => {
  const reference = new Date()
  const offset = zoneName(timezone, 'longOffset', reference).replace('GMT', 'UTC ').trim() || 'UTC'
  const abbr = zoneName(timezone, 'short', reference)
  const hasAbbr = /[a-z]/i.test(abbr) && !abbr.startsWith('GMT') && !abbr.startsWith('UTC')

  return hasAbbr ? `${offset} (${abbr})` : offset
}

export const formatTimezoneLabel = (
  timezone: string,
  localLabel = 'Local',
  local = localTimezone()
): string => {
  const resolved = timezone || local
  const prefix = resolved === local ? localLabel : cityName(resolved)

  return `${prefix} (${offsetAndAbbr(resolved)})`
}

export const defaultTimezones = (): string[] => {
  const local = localTimezone()
  const base =
    typeof Intl.supportedValuesOf === 'function' ? Intl.supportedValuesOf('timeZone') : []
  const curated = [
    local,
    'UTC',
    'America/New_York',
    'America/Los_Angeles',
    'Europe/London',
    'Europe/Paris',
    'Asia/Tokyo'
  ]

  const list = base.length > 0 ? [local, ...base] : curated

  return [...new Set(list)]
}
