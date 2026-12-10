import { type FilterMenuField, type FilterMenuModel } from '@aziontech/ui/filter-menu'
import { type ToggleGroupOption } from '@aziontech/ui/toggle-group'
import { useLocale } from '@aziontech/ui/use-locale'
import { computed, type ComputedRef, type Ref, watch } from 'vue'

import type { DashboardSwitcherFormat, DashboardSwitcherPeriod } from './dashboard-switcher.vue'
import type { SwitcherCopy } from './switcher-copy'

/** One formatter per figure format. */
export type DashboardSwitcherFormatters = Record<DashboardSwitcherFormat, (value: number) => string>

/** One period of the period filter. */
export interface DashboardSwitcherPeriodInfo {
  /** The period key. */
  value: DashboardSwitcherPeriod
  /** The label in the filter. */
  label: string
  /** The comparison shown under each figure delta. */
  comparison: string
}

export interface UseDashboardSwitcherOptions {
  /** The period the platform views read. */
  period: Ref<DashboardSwitcherPeriod>
  /** The filter menu model, kept in step with the period. */
  filters: Ref<FilterMenuModel>
  /** The block copy the period, quarter and filter labels read. */
  copy: () => SwitcherCopy
}

export interface UseDashboardSwitcherReturn {
  /** The quarters a view with its own period offers. */
  quarters: ComputedRef<ToggleGroupOption[]>
  /** The fields of the period filter. */
  filterFields: ComputedRef<FilterMenuField[]>
  /** The selected period. */
  periodInfo: ComputedRef<DashboardSwitcherPeriodInfo>
  /** One formatter per figure format. */
  formatters: DashboardSwitcherFormatters
}

const PERIOD_LABEL_KEYS = {
  '1h': 'period1h',
  '24h': 'period24h',
  '7d': 'period7d',
  '30d': 'period30d'
} as const satisfies Record<DashboardSwitcherPeriod, keyof SwitcherCopy>

const COMPARISON_KEYS = {
  '1h': 'comparison1h',
  '24h': 'comparison24h',
  '7d': 'comparison7d',
  '30d': 'comparison30d'
} as const satisfies Record<DashboardSwitcherPeriod, keyof SwitcherCopy>

const periodValues = Object.keys(PERIOD_LABEL_KEYS) as DashboardSwitcherPeriod[]

const defaultPeriod: DashboardSwitcherPeriod = '24h'

const periodOf = (
  copy: SwitcherCopy,
  value: DashboardSwitcherPeriod
): DashboardSwitcherPeriodInfo => ({
  value,
  label: copy[PERIOD_LABEL_KEYS[value]],
  comparison: copy[COMPARISON_KEYS[value]]
})

const periodsOf = (copy: SwitcherCopy): DashboardSwitcherPeriodInfo[] =>
  periodValues.map((value) => periodOf(copy, value))

const quartersOf = (copy: SwitcherCopy): ToggleGroupOption[] => [
  { label: copy.quarterQ2, value: 'q2' },
  { label: copy.quarterQ3, value: 'q3' },
  { label: copy.quarterQ4, value: 'q4' }
]

const filterFieldsOf = (copy: SwitcherCopy): FilterMenuField[] => [
  {
    id: 'period',
    label: copy.period,
    type: 'single',
    options: periodsOf(copy).map((entry) => ({ value: entry.value, label: entry.label }))
  }
]

const pickedPeriod = (model: FilterMenuModel): DashboardSwitcherPeriod => {
  const picked = model['period']?.[0]
  return periodValues.find((value) => value === picked) ?? defaultPeriod
}

export function useDashboardSwitcher(
  options: UseDashboardSwitcherOptions
): UseDashboardSwitcherReturn {
  const { period, filters, copy } = options

  watch(filters, (next) => {
    const picked = pickedPeriod(next)
    period.value = picked
    if (next['period']?.[0] !== picked) filters.value = { ...next, period: [picked] }
  })
  watch(period, (next) => {
    if (pickedPeriod(filters.value) !== next) filters.value = { ...filters.value, period: [next] }
  })
  const periods = computed(() => periodsOf(copy()))
  const periodInfo = computed(
    () =>
      periods.value.find((entry) => entry.value === period.value) ?? periodOf(copy(), defaultPeriod)
  )
  const quarters = computed(() => quartersOf(copy()))
  const filterFields = computed(() => filterFieldsOf(copy()))

  const { formatNumber } = useLocale()
  const fixed = (value: number, digits: number) =>
    formatNumber(value, { minimumFractionDigits: digits, maximumFractionDigits: digits })

  const formatCount = (value: number) =>
    formatNumber(value, { notation: 'compact', maximumFractionDigits: 1 })

  const formatters: DashboardSwitcherFormatters = {
    count: formatCount,
    bytes: (value) => {
      const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB']
      let scaled = value
      let unit = 0
      while (scaled >= 1000 && unit < units.length - 1) {
        scaled /= 1000
        unit += 1
      }
      return `${fixed(scaled, scaled >= 100 ? 0 : 1)} ${units[unit]}`
    },
    ms: (value) => `${Math.round(value)} ms`,
    percent: (value) => `${fixed(value, value < 1 ? 2 : 1)}%`,
    usd: (value) =>
      formatNumber(value, {
        style: 'currency',
        currency: 'USD',
        notation: 'compact',
        maximumFractionDigits: 1
      })
  }

  return { quarters, filterFields, periodInfo, formatters }
}
