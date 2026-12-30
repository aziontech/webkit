import { computed, type ComputedRef, type Ref, shallowRef, watch } from 'vue'

export function useDockedPanelContent(
  hosts: readonly Readonly<Ref<HTMLElement | null>>[]
): ComputedRef<HTMLElement | null> {
  const parking = shallowRef<HTMLElement | null>(null)
  const host = computed(() => hosts.find((candidate) => candidate.value)?.value ?? null)
  watch(
    host,
    (element) => {
      if (element) parking.value ??= document.createElement('div')
    },
    { flush: 'sync' }
  )
  return computed(() => host.value ?? parking.value)
}
