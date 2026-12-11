import { type MaybeRefOrGetter, toValue, watch } from 'vue'

import { useAnnouncer } from '../../../../composables/use-announcer'
import type { Translate } from '../lib/suggestion'

export interface UsePropertyFilterMatchCountOptions {
  count: MaybeRefOrGetter<number | undefined>
  t: Translate
}

export function usePropertyFilterMatchCount(options: UsePropertyFilterMatchCountOptions): void {
  const { announce } = useAnnouncer()
  watch(
    () => toValue(options.count),
    (count) => count !== undefined && announce(options.t('propertyFilter.matches', { count }))
  )
}
