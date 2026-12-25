import { computed, type ComputedRef, type MaybeRefOrGetter, onMounted, ref, toValue } from 'vue'

import { sampleReferenceTime } from './view-revocation-lists.sample'

export function useRevocationClock(
  now: MaybeRefOrGetter<Date | undefined>,
  live: MaybeRefOrGetter<boolean>
): ComputedRef<number> {
  const mountedAt = ref<number | null>(null)
  onMounted(() => {
    mountedAt.value = Date.now()
  })
  return computed(
    () =>
      toValue(now)?.getTime() ??
      (toValue(live) && mountedAt.value !== null ? mountedAt.value : sampleReferenceTime)
  )
}
