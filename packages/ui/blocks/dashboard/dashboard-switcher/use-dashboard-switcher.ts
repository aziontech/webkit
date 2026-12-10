import { type FilterMenuField, type FilterMenuModel } from '@aziontech/ui/filter-menu'
import { type ToggleGroupOption } from '@aziontech/ui/toggle-group'
import { useLocale } from '@aziontech/ui/use-locale'
import { computed, type ComputedRef, type Ref, watch } from 'vue'

import type { DashboardSwitcherFormat, DashboardSwitcherPeriod } from './dashboard-switcher.vue'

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
}

export interface UseDashboardSwitcherReturn {
  /** The quarters a view with its own period offers. */
  quarters: ToggleGroupOption[]
  /** The fields of the period filter. */
  filterFields: FilterMenuField[]
  /** The selected period. */
  periodInfo: ComputedRef<DashboardSwitcherPeriodInfo>
  /** One formatter per figure format. */
  formatters: DashboardSwitcherFormatters
}

const dayPeriod: DashboardSwitcherPeriodInfo = {
  value: '24h',
  label: 'Last 24 hours',
  comparison: 'vs previous 24 hours'
}

const periods: DashboardSwitcherPeriodInfo[] = [
  { value: '1h', label: 'Last hour', comparison: 'vs previous hour' },
  dayPeriod,
  { value: '7d', label: 'Last 7 days', comparison: 'vs previous 7 days' },
  { value: '30d', label: 'Last 30 days', comparison: 'vs previous 30 days' }
]

const defaultPeriod: DashboardSwitcherPeriod = '24h'

const quarters: ToggleGroupOption[] = [
  { label: 'Q2 2026', value: 'q2' },
  { label: 'Q3 2026', value: 'q3' },
  { label: 'Q4 2026', value: 'q4' }
]

const filterFields: FilterMenuField[] = [
  {
    id: 'period',
    label: 'Period',
    type: 'single',
    options: periods.map((entry) => ({ value: entry.value, label: entry.label }))
  }
]

const pickedPeriod = (model: FilterMenuModel): DashboardSwitcherPeriod => {
  const picked = model['period']?.[0]
  return periods.find((entry) => entry.value === picked)?.value ?? defaultPeriod
}

export function useDashboardSwitcher(
  options: UseDashboardSwitcherOptions
): UseDashboardSwitcherReturn {
  const { period, filters } = options

  watch(filters, (next) => {
    const picked = pickedPeriod(next)
    period.value = picked
    if (next['period']?.[0] !== picked) filters.value = { ...next, period: [picked] }
  })
  watch(period, (next) => {
    if (pickedPeriod(filters.value) !== next) filters.value = { ...filters.value, period: [next] }
  })
  const periodInfo = computed(
    () => periods.find((entry) => entry.value === period.value) ?? dayPeriod
  )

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
