import { onMounted, onScopeDispose, readonly, type Ref, ref } from 'vue'

export function useWideViewport(query = '(min-width: 40rem)'): Readonly<Ref<boolean>> {
  const wide = ref(false)
  let media: MediaQueryList | null = null
  const sync = (event: MediaQueryListEvent): void => {
    wide.value = event.matches
  }
  onMounted(() => {
    media = window.matchMedia(query)
    wide.value = media.matches
    media.addEventListener('change', sync)
  })
  onScopeDispose(() => media?.removeEventListener('change', sync))
  return readonly(wide)
}
