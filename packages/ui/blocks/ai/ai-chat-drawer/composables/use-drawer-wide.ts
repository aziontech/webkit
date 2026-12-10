import { onMounted, onScopeDispose, readonly, type Ref, ref } from 'vue'

export function useDrawerWide(): Readonly<Ref<boolean>> {
  const wide = ref(true)
  const wideQuery = globalThis.matchMedia?.('(min-width: 64rem)') ?? null
  const onWideChange = (event: MediaQueryListEvent) => {
    wide.value = event.matches
  }
  onMounted(() => {
    wide.value = wideQuery?.matches ?? true
    wideQuery?.addEventListener('change', onWideChange)
  })
  onScopeDispose(() => wideQuery?.removeEventListener('change', onWideChange))
  return readonly(wide)
}
