import { useResizeObserver } from '@vueuse/core'
import { onScopeDispose, readonly, type Ref, ref } from 'vue'

export function useDataTableWidth(rootEl: Ref<HTMLElement | null>): Readonly<Ref<number>> {
  const width = ref<number>(0)
  let frame = 0
  useResizeObserver(rootEl, (entries) => {
    const next = entries[0]?.contentRect.width ?? 0
    globalThis.cancelAnimationFrame(frame)
    frame = globalThis.requestAnimationFrame(() => {
      width.value = next
    })
  })
  onScopeDispose(() => {
    if (frame) globalThis.cancelAnimationFrame(frame)
  })
  return readonly(width)
}
