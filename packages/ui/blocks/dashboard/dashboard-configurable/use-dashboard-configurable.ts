import type { BarListItem } from '@aziontech/ui/bar-list'
import type { ChartSeries } from '@aziontech/ui/chart'
import type { DashboardGridLayoutItem } from '@aziontech/ui/dashboard-grid'
import { useLocale } from '@aziontech/ui/use-locale'
import { computed, type ComputedRef, readonly, type Ref, ref, type WritableComputedRef } from 'vue'

import type { ConfigurableCopy } from './configurable-copy'
import type {
  ConfigurableDashboardCardId,
  ConfigurableDashboardChartId,
  ConfigurableDashboardProps
} from './dashboard-configurable.vue'
import { sampleLabels, sampleSeries, sampleSources } from './sample'

/** How a card draws its data. */
export type ConfigurableDashboardCardVariant = 'area' | 'donut' | 'line' | 'bar' | 'bar-list'

/** How a card formats its values. */
export type ConfigurableDashboardCardFormat = 'count' | 'bytes' | 'ms'

/** What a card shows, by card id. */
export interface ConfigurableDashboardCard {
  /** Card title. */
  title: string
  /** One sentence on what the card measures. */
  hint: string
  /** How the card draws its data. */
  kind: ConfigurableDashboardCardVariant
  /** How the card formats its values. */
  format: ConfigurableDashboardCardFormat
}

const cards: Record<
  ConfigurableDashboardCardId,
  Pick<ConfigurableDashboardCard, 'kind' | 'format'>
> = {
  requests: { kind: 'area', format: 'count' },
  regions: { kind: 'donut', format: 'count' },
  transfer: { kind: 'line', format: 'bytes' },
  errors: { kind: 'bar', format: 'count' },
  sources: { kind: 'bar-list', format: 'count' },
  latency: { kind: 'line', format: 'ms' }
}

const defaultSpans: Record<ConfigurableDashboardCardId, number> = {
  requests: 8,
  regions: 4,
  transfer: 6,
  errors: 6,
  sources: 4,
  latency: 8
}

const defaultLayout: DashboardGridLayoutItem[] = Object.entries(defaultSpans).map(([id, span]) => ({
  id,
  span
}))

type NumberFormat = ReturnType<typeof useLocale>['formatNumber']

const formattersFor = (
  formatNumber: NumberFormat
): Record<ConfigurableDashboardCardFormat, (value: number) => string> => {
  const fixed = (value: number, digits: number) =>
    formatNumber(value, { minimumFractionDigits: digits, maximumFractionDigits: digits })
  return {
    count: (value) => formatNumber(value, { notation: 'compact', maximumFractionDigits: 1 }),
    bytes: (value) => {
      const steps = ['B', 'KB', 'MB', 'GB', 'TB']
      let current = value
      let index = 0
      while (current >= 1000 && index < steps.length - 1) {
        current /= 1000
        index += 1
      }
      return `${fixed(current, current >= 100 || index === 0 ? 0 : 1)} ${steps[index]}`
    },
    ms: (value) => `${Math.round(value)} ms`
  }
}

export interface UseDashboardConfigurableReturn {
  /** The cards in order, with their span and height. */
  layout: WritableComputedRef<DashboardGridLayoutItem[]>
  /** The interval labels of the time charts. */
  periods: ComputedRef<string[]>
  /** The services ranked in Top sources. */
  sources: ComputedRef<BarListItem[]>
  /** Nothing was recorded in the period. */
  nothing: ComputedRef<boolean>
  /** The layout differs from the default. */
  customized: ComputedRef<boolean>
  /** The last move or reset, for the live region. */
  announcement: Readonly<Ref<string>>
  /** What a card shows. */
  cardOf: (id: string) => ConfigurableDashboardCard
  /** The series of a chart card. */
  seriesOf: (id: string) => ChartSeries[]
  /** The value formatter of a card. */
  formatterOf: (id: string) => (value: number) => string
  /** Puts the default layout back. */
  reset: () => void
  /** Moves a card one place up or down. */
  moveCard: (id: string, step: -1 | 1) => void
}

export function useDashboardConfigurable(
  source: () => ConfigurableDashboardProps,
  layoutModel: Ref<DashboardGridLayoutItem[] | undefined>,
  copy: () => ConfigurableCopy
): UseDashboardConfigurableReturn {
  const layout = computed<DashboardGridLayoutItem[]>({
    get: () => layoutModel.value ?? defaultLayout.map((card) => ({ ...card })),
    set: (next) => {
      layoutModel.value = next
    }
  })

  const blocked = computed(() => !!source().loading || !!source().error)
  const periods = computed(() => source().periods ?? (blocked.value ? [] : sampleLabels))
  const chartSeries = computed(() => source().series ?? (blocked.value ? {} : sampleSeries))
  const sources = computed(() => source().sources ?? (blocked.value ? [] : sampleSources))
  const nothing = computed(
    () =>
      !blocked.value &&
      sources.value.length === 0 &&
      Object.values(chartSeries.value).every((entry) => !entry?.length)
  )

  const cardOf = (id: string): ConfigurableDashboardCard => {
    const key = id as ConfigurableDashboardCardId
    return { ...cards[key], title: copy()[`${key}Title`], hint: copy()[`${key}Hint`] }
  }
  const seriesOf = (id: string) => chartSeries.value[id as ConfigurableDashboardChartId] ?? []

  const formatters = formattersFor(useLocale().formatNumber)
  const formatterOf = (id: string) => formatters[cardOf(id).format]

  const announcement = ref('')

  const customized = computed(() => JSON.stringify(layout.value) !== JSON.stringify(defaultLayout))

  const reset = () => {
    layout.value = defaultLayout.map((card) => ({ ...card }))
    announcement.value = copy().layoutReset
  }

  const moveCard = (id: string, step: -1 | 1) => {
    const from = layout.value.findIndex((card) => card.id === id)
    const to = from + step
    if (from < 0 || to < 0 || to >= layout.value.length) return
    const next = [...layout.value]
    ;[next[from], next[to]] = [next[to]!, next[from]!]
    layout.value = next
    announcement.value = copy().cardMoved(cardOf(id).title, to + 1, next.length)
  }

  return {
    layout,
    periods,
    sources,
    nothing,
    customized,
    announcement: readonly(announcement),
    cardOf,
    seriesOf,
    formatterOf,
    reset,
    moveCard
  }
}
