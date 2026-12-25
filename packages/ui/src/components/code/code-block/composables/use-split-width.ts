import { onMounted, onScopeDispose, readonly, type Ref, ref } from 'vue'

const SPLIT_MIN_WIDTH = 640

export function useSplitWidth(contentEl: Ref<HTMLElement | null>): Readonly<Ref<boolean>> {
  const fits = ref(true)
  let observer: ResizeObserver | undefined
  let frame = 0

  onMounted(() => {
    if (!contentEl.value) return
    observer = new ResizeObserver(([entry]) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const width = entry.contentRect.width
        fits.value = !width || width >= SPLIT_MIN_WIDTH
      })
    })
    observer.observe(contentEl.value)
  })
  onScopeDispose(() => {
    observer?.disconnect()
    if (frame) cancelAnimationFrame(frame)
  })

  return readonly(fits)
}
