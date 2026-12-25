import { onMounted, onScopeDispose, type Ref, watch } from 'vue'

import { useMediaQuery } from '../../../../composables/use-media-query'
import { createHeightTravel } from '../lib/height-travel'

export function useContentHeight(
  boxEl: Ref<HTMLElement | null>,
  contentEl: Ref<HTMLElement | null>
): void {
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const travel = createHeightTravel(boxEl, reduced)
  let observer: ResizeObserver | null = null

  watch(contentEl, (next, previous) => {
    if (previous) observer?.unobserve(previous)
    travel.reset()
    if (next) observer?.observe(next)
  })

  watch(boxEl, (next, previous) => {
    previous?.removeEventListener('transitionend', travel.onTransitionend)
    next?.addEventListener('transitionend', travel.onTransitionend)
  })

  onMounted(() => {
    observer = new ResizeObserver(travel.onResize)
    if (contentEl.value) observer.observe(contentEl.value)
    boxEl.value?.addEventListener('transitionend', travel.onTransitionend)
  })

  onScopeDispose(() => {
    observer?.disconnect()
    observer = null
    boxEl.value?.removeEventListener('transitionend', travel.onTransitionend)
    travel.release()
  })
}
