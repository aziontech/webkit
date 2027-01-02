import { useResizeObserver } from '@vueuse/core'
import { type MaybeRefOrGetter, readonly, type Ref, ref } from 'vue'

export interface UseContentHeightReturn {
  /** The content's measured height in pixels; 0 before the first measure. */
  height: Readonly<Ref<number>>
  /** The height changed after the first measure and the container is easing to it. */
  resizing: Readonly<Ref<boolean>>
  /** Bind to the container's transitionend: the resize is over. */
  onTransitionend: () => void
}

export function useContentHeight(
  contentEl: MaybeRefOrGetter<HTMLElement | null>
): UseContentHeightReturn {
  const height = ref(0)
  const resizing = ref(false)

  useResizeObserver(contentEl, ([entry]) => {
    if (!entry) return
    const next = Math.round(entry.contentRect.height)
    if (height.value && next !== height.value) resizing.value = true
    height.value = next
  })

  const onTransitionend = () => {
    resizing.value = false
  }

  return { height: readonly(height), resizing: readonly(resizing), onTransitionend }
}
