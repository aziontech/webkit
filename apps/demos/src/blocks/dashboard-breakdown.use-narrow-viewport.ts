import { computed, type ComputedRef, onMounted, onScopeDispose, ref } from 'vue'

export function useNarrowViewport(query: string): ComputedRef<boolean> {
  const narrow = ref(false)
  let media: MediaQueryList | null = null
  const onChange = (event: MediaQueryListEvent) => {
    narrow.value = event.matches
  }
  onMounted(() => {
    media = globalThis.matchMedia?.(query) ?? null
    if (!media) return
    narrow.value = media.matches
    media.addEventListener('change', onChange)
  })
  onScopeDispose(() => media?.removeEventListener('change', onChange))
  return computed(() => narrow.value)
}
