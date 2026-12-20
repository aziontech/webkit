import { computed, type ComputedRef, shallowRef, watch } from 'vue'

type Sample = typeof import('../sample')

export interface UseSampleReturn {
  sample: ComputedRef<Sample | undefined>
  pending: ComputedRef<boolean>
}

export function useSample(needed: () => boolean): UseSampleReturn {
  const loaded = shallowRef<Sample>()
  watch(
    needed,
    async (now) => {
      if (now && !loaded.value) loaded.value = await import('../sample')
    },
    { immediate: true }
  )
  return {
    sample: computed(() => (needed() ? loaded.value : undefined)),
    pending: computed(() => needed() && !loaded.value)
  }
}
