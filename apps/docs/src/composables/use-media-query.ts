import { onMounted, onScopeDispose, readonly, type Ref, ref } from 'vue'

export function useMediaQuery(query: string): Readonly<Ref<boolean>> {
  const matches = ref(false)
  let list: MediaQueryList | null = null
  const update = () => {
    matches.value = list?.matches ?? false
  }
  onMounted(() => {
    list = window.matchMedia(query)
    list.addEventListener('change', update)
    update()
  })
  onScopeDispose(() => list?.removeEventListener('change', update))
  return readonly(matches)
}
