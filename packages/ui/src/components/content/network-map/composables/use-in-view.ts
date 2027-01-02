import { onMounted, onScopeDispose, type ShallowRef } from 'vue'

export interface UseInViewReturn {
  isVisible: () => boolean
  prefersReducedMotion: () => boolean
  onReducedMotion: (callback: () => void) => void
}

export function useInView(
  boxEl: Readonly<ShallowRef<HTMLElement | null>>,
  onEnter: () => void
): UseInViewReturn {
  let visible = false
  let reduced: MediaQueryList | null = null
  let sight: IntersectionObserver | null = null
  const listeners: { onReduce: () => void } = { onReduce: () => {} }
  const onChange = () => listeners.onReduce()

  onMounted(() => {
    const box = boxEl.value
    if (!box) return
    reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)') ?? null
    reduced?.addEventListener('change', onChange)
    sight = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false
      if (visible) onEnter()
    })
    sight.observe(box)
  })

  onScopeDispose(() => {
    sight?.disconnect()
    reduced?.removeEventListener('change', onChange)
  })

  return {
    isVisible: () => visible,
    prefersReducedMotion: () => reduced?.matches ?? false,
    onReducedMotion: (callback: () => void) => {
      listeners.onReduce = callback
    }
  }
}
