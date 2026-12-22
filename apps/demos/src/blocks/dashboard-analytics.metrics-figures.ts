import type { ChartSeries } from '@aziontech/ui/chart'
import type { DateRangeValue } from '@aziontech/ui/date-range-picker'
import type { PropertyFilterQuery } from '@aziontech/ui/property-filter'
import { useTimeRange } from '@aziontech/ui/use-time-range'
import { computed, type Ref } from 'vue'

import { type MetricFormat } from './dashboard-analytics.analytics-report'
import {
  type Breakdown,
  type BreakdownRow,
  type Panel,
  type Period,
  type Product,
  seededFigure,
  seededSeries,
  type Tile
} from './dashboard-analytics.metrics-data'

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
  data: () => MetricsPageData | undefined
  product: Ref<string>
  view: Ref<string>
  period: Ref<string>
  formatters: Record<MetricFormat, (value: number) => string>
  /** The custom range, when the period is `custom`. */
  range?: () => DateRangeValue | null
  /** The label and the comparison label of the `custom` period. */
  customPeriod?: () => Pick<Period, 'label' | 'comparison'>
}

const tileFigure = (
  data: MetricsPageData | undefined,
  product: Product,
  tile: Tile,
  period: Period
): MetricsFigure | { value: null; delta: null; trend: number[] } => {
  if (!data)
    return seededFigure(`${product.id}:${tile.id}:${period.value}`, tile.base, period, tile.rate)
  return data.tiles[tile.id] ?? { value: null, delta: null, trend: [] }
}

const panelSeries = (
  data: MetricsPageData | undefined,
  product: Product,
  panel: Panel,
  period: Period
): ChartSeries[] =>
  data ? (data.panels[panel.id] ?? []) : seededSeries(product.id, panel.series, period, panel.rate)

const breakdownSource = (
  data: MetricsPageData | undefined,
  breakdown: Breakdown,
  period: Period
): BreakdownRow[] =>
  data
    ? (data.breakdowns[breakdown.id] ?? [])
    : breakdown.rows.map((row) => ({
        ...row,
        requests: Math.round(Number(row.requests) * period.scale)
      }))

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
      begin: from.value?.toISOString() ?? fallback.begin,
      end: to.value?.toISOString() ?? fallback.end
    }
  })
  const product = computed(() => {
    const list = options.products()
    return list.find((entry) => entry.id === options.product.value) ?? list[0]!
  })
  const currentView = computed(
    () => product.value.views?.find((entry) => entry.id === options.view.value) ?? null
  )
  const labels = computed(() => options.data()?.labels ?? currentPeriod.value.labels)

  const tiles = computed(() =>
    product.value.tiles.map((tile) => ({
      ...tile,
      ...tileFigure(options.data(), product.value, tile, currentPeriod.value),
      formatValue: options.formatters[tile.format]
    }))
  )

  const panels = computed(() =>
    product.value.panels
      .filter((panel) => !currentView.value || currentView.value.panels.includes(panel.id))
      .map((panel) => ({
        ...panel,
        series: panelSeries(options.data(), product.value, panel, currentPeriod.value)
      }))
  )

  const breakdownRows = (breakdown: Breakdown): BreakdownRow[] => {
    const rows = breakdownSource(options.data(), breakdown, currentPeriod.value)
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
