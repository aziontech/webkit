import type { DateRangeUnit, DateRangeValue, RelativeOption } from '@aziontech/ui/date-range-picker'
import { computed, type ComputedRef, type MaybeRefOrGetter, type Ref, toValue } from 'vue'

import type { ActivityHistoryCopy } from './account-activity-history.activity-history-copy'
import type { ActivityHistoryEvent } from './account-activity-history.vue'

export interface UseAccountActivityHistoryOptions {
  /** The selected period; widening writes the next longer preset to it. */
  range: Ref<DateRangeValue>
  /** Every event the block holds, before the period narrows them. */
  entries: MaybeRefOrGetter<ActivityHistoryEvent[]>
  /** The moment relative periods count back from, in milliseconds. */
  referenceTime: MaybeRefOrGetter<number>
  /** The block's copy; the widen label reads from it. */
  copy: MaybeRefOrGetter<ActivityHistoryCopy>
}

export interface UseAccountActivityHistoryReturn {
  /** The relative periods the picker offers. */
  relativeOptions: RelativeOption[]
  /** The events inside the selected period. */
  inRange: ComputedRef<ActivityHistoryEvent[]>
  /** The next longer preset, or null at the retention limit. */
  widerRange: ComputedRef<RelativeOption | null>
  /** The label of the button that widens the period. */
  widenLabel: ComputedRef<string>
  /** Selects the next longer preset. */
  widenRange: () => void
}

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const RETENTION_DAYS = 90

const UNIT_MS: Partial<Record<DateRangeUnit, number>> = {
  minute: MINUTE,
  hour: HOUR,
  day: DAY,
  week: 7 * DAY
}

const relativeOptions: RelativeOption[] = [
  { key: 'last-15-minutes', amount: 15, unit: 'minute' },
  { key: 'last-1-hour', amount: 1, unit: 'hour' },
  { key: 'last-24-hours', amount: 24, unit: 'hour' },
  { key: 'last-7-days', amount: 7, unit: 'day' },
  { key: 'last-30-days', amount: 30, unit: 'day' },
  { key: 'last-90-days', amount: 90, unit: 'day' }
]

export function useAccountActivityHistory(
  options: UseAccountActivityHistoryOptions
): UseAccountActivityHistoryReturn {
  const { range } = options

  const period = computed(() => {
    const value = range.value
    if (value?.type === 'absolute') {
      return { start: new Date(value.start).getTime(), end: new Date(value.end).getTime() }
    }
    if (value?.type === 'since') {
      return { start: new Date(value.start).getTime(), end: Number.POSITIVE_INFINITY }
    }
    const span = (value?.amount ?? 30) * (UNIT_MS[value?.unit] ?? DAY)
    return { start: toValue(options.referenceTime) - span, end: Number.POSITIVE_INFINITY }
  })

  const inRange = computed(() =>
    toValue(options.entries).filter((entry) => {
      const time = entry.at.getTime()
      return time >= period.value.start && time <= period.value.end
    })
  )

  const widerRange = computed<RelativeOption | null>(() => {
    const span =
      period.value.end === Number.POSITIVE_INFINITY
        ? toValue(options.referenceTime) - period.value.start
        : period.value.end - period.value.start
    if (span >= RETENTION_DAYS * DAY) return null
    return (
      relativeOptions.find((option) => option.amount * (UNIT_MS[option.unit] ?? DAY) > span) ?? null
    )
  })

  const widenLabel = computed(() => {
    const next = widerRange.value
    if (!next) return ''
    return toValue(options.copy).widenRange(next.amount, next.unit)
  })

  const widenRange = () => {
    const next = widerRange.value
    if (next)
      range.value = { type: 'relative', amount: next.amount, unit: next.unit, key: next.key }
  }

  return { relativeOptions, inRange, widerRange, widenLabel, widenRange }
}
