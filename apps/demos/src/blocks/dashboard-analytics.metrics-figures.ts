import type { ChartSeries } from '@aziontech/ui/chart'
import type { DateRangeValue } from '@aziontech/ui/date-range-picker'
import type { PropertyFilterQuery } from '@aziontech/ui/property-filter'
import { useTimeRange } from '@aziontech/ui/use-time-range'
import { computed, type Ref } from 'vue'

import { type MetricFormat } from './dashboard-analytics.analytics-report'
import { type Breakdown, type BreakdownRow, type Period, type Product } from './dashboard-analytics.metrics-data'

/** The measured part of one tile. */
export interface MetricsFigure {
  /** The figure for the period. */
  value: number
  /** Change against the previous period, in percent. */
  delta: number
  /** The sparkline, one value per interval. */
  trend: number[]
}

/** What the page loaded for the product, dashboard and period on screen. */
export interface MetricsPageData {
  /** One label per interval of the period; the charts and the CSV rows follow them. */
  labels: string[]
  /** Figures per tile id of the product. */
  tiles: Record<string, MetricsFigure>
  /** Series per panel id of the product. */
  panels: Record<string, ChartSeries[]>
  /** Rows per breakdown id of the dashboard. */
  breakdowns: Record<string, BreakdownRow[]>
}

/** What the page loaded for the period on screen, across products. */
export type OverviewPageData = Omit<MetricsPageData, 'breakdowns'>

/** What View in Events carries, so the Events page opens on the same slice. */
export interface MetricsEventsFilters {
  /** Id of the product tab. */
  product: string
  /** Id of the product dashboard. */
  view: string
  /** The period key, `custom` with a range. */
  period: string
  /** The custom range, when the period is custom. */
  range: DateRangeValue | null
  /** The filter bar tokens. */
  filters: PropertyFilterQuery
}

export interface UseMetricsFiguresOptions {
  products: () => Product[]
  periods: () => Period[]
  data: () => MetricsPageData
  product: Ref<string>
  view: Ref<string>
  period: Ref<string>
  formatters: Record<MetricFormat, (value: number) => string>
  /** The custom range, when the period is `custom`. */
  range?: () => DateRangeValue | null
  /** The label and the comparison label of the `custom` period. */
  customPeriod?: () => Pick<Period, 'label' | 'comparison'>
}

const noFigure = { value: null, delta: null, trend: [] }

export const tileFigure = (
  data: OverviewPageData,
  tile: string
): MetricsFigure | { value: null; delta: null; trend: number[] } => data.tiles[tile] ?? noFigure

export function useMetricsFigures(options: UseMetricsFiguresOptions) {
  const { from, to } = useTimeRange(() => options.range?.())
  const currentPeriod = computed<Period>(() => {
    const list = options.periods()
    const listed = list.find((entry) => entry.value === options.period.value)
    if (listed) return listed
    const fallback = list[1] ?? list[0]!
    const custom = options.period.value === 'custom' ? options.customPeriod?.() : undefined
    if (!custom) return fallback
    return {
      ...fallback,
      ...custom,
      value: 'custom',
      ...(from.value ? { begin: from.value.toISOString() } : {}),
      ...(to.value ? { end: to.value.toISOString() } : {})
    }
  })
  const product = computed(() => {
    const list = options.products()
    return list.find((entry) => entry.id === options.product.value) ?? list[0]!
  })
  const currentView = computed(
    () => product.value.views?.find((entry) => entry.id === options.view.value) ?? null
  )
  const labels = computed(() => options.data().labels)

  const tiles = computed(() =>
    product.value.tiles.map((tile) => ({
      ...tile,
      ...tileFigure(options.data(), tile.id),
      formatValue: options.formatters[tile.format]
    }))
  )

  const panels = computed(() =>
    product.value.panels
      .filter((panel) => !currentView.value || currentView.value.panels.includes(panel.id))
      .map((panel) => ({
        ...panel,
        series: options.data().panels[panel.id] ?? []
      }))
  )

  const breakdownRows = (breakdown: Breakdown): BreakdownRow[] => {
    const rows = options.data().breakdowns[breakdown.id] ?? []
    if (!breakdown.classes) return rows
    return rows.map((row) => ({ ...row, statusClass: String(row.status).charAt(0) }))
  }

  return {
    currentPeriod,
    product,
    currentView,
    labels,
    tiles,
    panels,
    breakdowns: computed(() => currentView.value?.breakdowns ?? []),
    breakdownRows
  }
}
