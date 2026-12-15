import { type ToggleGroupOption } from '@aziontech/ui/toggle-group'
import { useLocale } from '@aziontech/ui/use-locale'
import { formatBytes } from '@aziontech/ui/utils/format-bytes'
import { computed, type ComputedRef, type Ref } from 'vue'

import type { SwitcherCopy } from './dashboard-switcher.switcher-copy'
import type { DashboardSwitcherFormat, DashboardSwitcherPeriod } from './dashboard-switcher.vue'

/** One formatter per figure format. */
export type DashboardSwitcherFormatters = Record<DashboardSwitcherFormat, (value: number) => string>

/** One period of the period Select. */
export interface DashboardSwitcherPeriodInfo {
  /** The period key. */
  value: DashboardSwitcherPeriod
  /** The label in the Select. */
  label: string
  /** The comparison shown under each figure delta. */
  comparison: string
}

export interface UseDashboardSwitcherOptions {
  /** The period the platform views read. */
  period: Ref<DashboardSwitcherPeriod>
  /** The block copy the period and quarter labels read. */
  copy: () => SwitcherCopy
}

export interface UseDashboardSwitcherReturn {
  /** The quarters a view with its own period offers. */
  quarters: ComputedRef<ToggleGroupOption[]>
  /** The options of the period Select. */
  periodOptions: ComputedRef<{ value: DashboardSwitcherPeriod; label: string }[]>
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

export function useDashboardSwitcher(
  options: UseDashboardSwitcherOptions
): UseDashboardSwitcherReturn {
  const { period, copy } = options

  const periods = computed(() => periodsOf(copy()))
  const periodInfo = computed(
    () =>
      periods.value.find((entry) => entry.value === period.value) ?? periodOf(copy(), defaultPeriod)
  )
  const quarters = computed(() => quartersOf(copy()))
  const periodOptions = computed(() =>
    periods.value.map((entry) => ({ value: entry.value, label: entry.label }))
  )

  const { formatNumber, locale } = useLocale()
  const fixed = (value: number, digits: number) =>
    formatNumber(value, { minimumFractionDigits: digits, maximumFractionDigits: digits })

  const formatCount = (value: number) =>
    formatNumber(value, { notation: 'compact', maximumFractionDigits: 1 })

  const formatters: DashboardSwitcherFormatters = {
    count: formatCount,
    bytes: (value) => formatBytes(value, locale.value),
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

  return { quarters, periodOptions, periodInfo, formatters }
}
