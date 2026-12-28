import { computed, type ComputedRef, type Ref } from 'vue'

import { ANALYTICS_COPY, type AnalyticsCopy } from './dashboard-analytics.analytics-copy'
import { type ComparedPeriod, comparedPeriod, comparedPeriods } from './dashboard-analytics.analytics-report'

/** The props every page with a compared period takes. */
export interface ComparedPeriodProps {
  /** The first load of the period. */
  loading?: boolean
  /** Why the period could not load. */
  error?: string
  /** Copy that replaces the English defaults, key by key. */
  labels?: Partial<AnalyticsCopy>
}

export interface UseComparedPeriodReturn {
  /** The English copy with the replacements. */
  copy: ComputedRef<AnalyticsCopy>
  /** The Period Select entries. */
  periods: ComputedRef<ComparedPeriod[]>
  /** The selected period. */
  current: ComputedRef<ComparedPeriod>
  /** The period is loading or failed: the card actions have nothing to act on. */
  blocked: ComputedRef<boolean>
}

/** The copy, the periods, the selected one and whether there is nothing to act on yet, for a page with a Period Select. */
export function useComparedPeriod(
  props: Readonly<ComparedPeriodProps>,
  period: Ref<string>
): UseComparedPeriodReturn {
  const copy = computed<AnalyticsCopy>(() => ({ ...ANALYTICS_COPY, ...props.labels }))
  const periods = computed(() => comparedPeriods(copy.value))
  const current = computed(() => comparedPeriod(periods.value, period.value))
  const blocked = computed(() => Boolean(props.loading || props.error))

  return { copy, periods, current, blocked }
}
