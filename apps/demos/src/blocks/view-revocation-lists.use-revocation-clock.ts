import { computed, type ComputedRef, type MaybeRefOrGetter, onMounted, ref, toValue } from 'vue'

export function useRevocationClock(now: MaybeRefOrGetter<Date | undefined>): ComputedRef<number> {
  const openedAt = ref(Date.now())
  onMounted(() => {
    openedAt.value = Date.now()
  })
  return computed(() => toValue(now)?.getTime() ?? openedAt.value)
}
