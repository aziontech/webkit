import { onScopeDispose, readonly, type Ref, ref, watch } from 'vue'

export function useTransferSpace(cardEl: Readonly<Ref<HTMLElement | null>>): Readonly<Ref<number>> {
  const height = ref(0)
  let observer: ResizeObserver | null = null

  const stop = () => {
    observer?.disconnect()
    observer = null
  }

  watch(
    cardEl,
    (next) => {
      stop()
      height.value = 0
      if (!next || typeof ResizeObserver === 'undefined') return
      observer = new ResizeObserver(([entry]) => {
        height.value = entry ? entry.target.getBoundingClientRect().height : 0
      })
      observer.observe(next)
    },
    { immediate: true, flush: 'post' }
  )

  onScopeDispose(stop)

  return readonly(height)
}
