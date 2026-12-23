import { computed, type ComputedRef, onMounted, onScopeDispose, type Ref, ref } from 'vue'

const SPLIT_MIN_WIDTH = 640

export function useSplitWidth(contentEl: Ref<HTMLElement | null>): ComputedRef<boolean> {
  const contentWidth = ref(0)
  let observer: ResizeObserver | null = null
  let frame = 0

  onMounted(() => {
    if (!contentEl.value || typeof ResizeObserver === 'undefined') return
    observer = new ResizeObserver(([entry]) => {
      const width = entry?.contentRect.width ?? 0
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        contentWidth.value = width
      })
    })
    observer.observe(contentEl.value)
  })
  onScopeDispose(() => {
    observer?.disconnect()
    if (frame) cancelAnimationFrame(frame)
  })

  return computed(() => contentWidth.value === 0 || contentWidth.value >= SPLIT_MIN_WIDTH)
}
