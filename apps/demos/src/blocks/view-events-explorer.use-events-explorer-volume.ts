import type { ChartRange, ChartSeries } from '@aziontech/ui/chart'
import { computed, type ComputedRef, type Ref } from 'vue'

import {
  defaultPeriod,
  eventBuckets,
  eventSummary,
  periodRange,
  statusClassesIn,
  statusColors
} from './view-events-explorer.event-log'
import type { EventsExplorerCopy } from './view-events-explorer.events-explorer-copy'
import type { UseEventsExplorerFormatReturn } from './view-events-explorer.use-events-explorer-format'
import type { UseEventsExplorerLogReturn } from './view-events-explorer.use-events-explorer-log'
import type {
  EventsExplorerBucket,
  EventsExplorerFilters,
  EventsExplorerProps,
  EventsExplorerSummary
} from './view-events-explorer.vue'

/** The numbers and the volume chart above the log. */
export interface UseEventsExplorerVolumeReturn {
  /** The numbers above the chart. */
  summary: ComputedRef<EventsExplorerSummary>
  /** The share of errors, as the Errors number reads it out. */
  errorShareLabel: ComputedRef<string>
  /** Start of each bar. */
  volumeLabels: ComputedRef<Date[]>
  /** One stacked series per group of status. */
  volumeSeries: ComputedRef<ChartSeries[]>
  /** Name of the chart, with its summary and how to use it. */
  chartLabel: ComputedRef<string>
  /** Filters the period to a span of bars. */
  selectVolume: (span: ChartRange | null) => void
}

const chartLabelOf = (
  buckets: ComputedRef<EventsExplorerBucket[]>,
  windowLabel: ComputedRef<string>,
  format: UseEventsExplorerFormatReturn,
  copy: () => EventsExplorerCopy
) => {
  const busiestIndex = computed(() =>
    buckets.value.reduce(
      (highest, bucket, index) =>
        bucket.total > (buckets.value[highest]?.total ?? 0) ? index : highest,
      0
    )
  )

  const busiestBucket = computed(() => buckets.value[busiestIndex.value] ?? null)

  const chartSummary = computed(() => {
    if (!busiestBucket.value?.total) return copy().noEventsInWindow(windowLabel.value)
    return copy().busiestBucket(
      format.formatEventClock(busiestBucket.value.at),
      busiestBucket.value.total,
      format.formatNumber(busiestBucket.value.total)
    )
  })

  return computed(() => copy().chartLabel(windowLabel.value, chartSummary.value))
}

export function useEventsExplorerVolume(
  props: EventsExplorerProps,
  filters: Ref<EventsExplorerFilters>,
  log: Pick<UseEventsExplorerLogReturn, 'matchedEvents' | 'nowDate'>,
  format: UseEventsExplorerFormatReturn,
  copy: () => EventsExplorerCopy
): UseEventsExplorerVolumeReturn {
  const { matchedEvents, nowDate } = log
  const appliedPeriod = computed(() => filters.value.period?.[0] || defaultPeriod)
  const activeWindow = computed(() => periodRange(appliedPeriod.value, nowDate.value))

  const windowLabel = computed(() => {
    const period = appliedPeriod.value
    if (period && typeof period === 'object') return format.formatPeriod(period)
    const { window15m, window1h, window6h, window24h } = copy()
    const windows: Record<string, string> = {
      '15m': window15m,
      '1h': window1h,
      '6h': window6h,
      '24h': window24h
    }
    return windows[String(period)] ?? window15m
  })

  const buckets = computed(
    () => props.buckets ?? eventBuckets(matchedEvents.value, activeWindow.value, nowDate.value)
  )
  const summary = computed(() => props.summary ?? eventSummary(matchedEvents.value))

  const errorShareLabel = computed(() =>
    summary.value.total
      ? copy().errorShare(
          format.formatNumber((summary.value.errors / summary.value.total) * 100, {
            minimumFractionDigits: 1,
            maximumFractionDigits: 1
          })
        )
      : copy().errorShareNone
  )

  const volumeLabels = computed(() => buckets.value.map((bucket) => bucket.at))

  const volumeSeries = computed<ChartSeries[]>(() =>
    statusClassesIn(buckets.value).map((group) => ({
      name: group === 'none' ? copy().noStatus : group,
      id: group,
      color: statusColors[group],
      values: buckets.value.map((bucket) => bucket.statuses[group] ?? 0)
    }))
  )

  const selectVolume = (span: ChartRange | null) => {
    if (!span) return
    const from = buckets.value[span[0]]
    const to = buckets.value[span[1]]
    if (from && to) filters.value = { ...filters.value, period: [{ start: from.at, end: to.end }] }
  }

  const chartLabel = chartLabelOf(buckets, windowLabel, format, copy)

  return { summary, errorShareLabel, volumeLabels, volumeSeries, chartLabel, selectVolume }
}
