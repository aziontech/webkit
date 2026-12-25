import { computed, type ComputedRef, type MaybeRefOrGetter, ref, toValue } from 'vue'

import { sampleMatches } from '../blocks/view-waf-tuning.sample'
import type { WafTuningMatch, WafTuningRange } from '../blocks/view-waf-tuning.vue'

const allowedRules = ref<string[]>([])

const RANGE_FACTORS: Record<WafTuningRange, number> = { '1h': 0.05, '24h': 1, '7d': 6.4 }

export function useWafMatches(
  range: MaybeRefOrGetter<WafTuningRange>
): ComputedRef<WafTuningMatch[]> {
  return computed(() =>
    sampleMatches
      .filter((match) => !allowedRules.value.includes(match.ruleId))
      .map((match) => ({ ...match, hits: Math.round(match.hits * RANGE_FACTORS[toValue(range)]) }))
  )
}

export function allowWafMatches(matches: readonly WafTuningMatch[]) {
  allowedRules.value = [...allowedRules.value, ...matches.map((match) => match.ruleId)]
}
