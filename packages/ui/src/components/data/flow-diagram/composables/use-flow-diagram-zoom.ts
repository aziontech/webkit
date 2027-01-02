import { type ComputedRef, type MaybeRefOrGetter, nextTick, type Ref, toValue } from 'vue'

const WHEEL_LIMIT = 25
const WHEEL_RATE = 0.01
const KEY_FACTOR = 1.2

export interface UseFlowDiagramZoomReturn {
  /** Zooms to a factor and keeps the point under the given screen position still; the box centre when no position is given. */
  zoomAt: (next: number, clientX?: number, clientY?: number) => Promise<void>
  /** Zooms with Control or Command and the wheel, or a trackpad pinch, around the pointer. */
  onWheel: (event: WheelEvent) => boolean
  /** Zooms with plus, minus and zero while the canvas holds focus. */
  onKeydown: (event: KeyboardEvent) => boolean
}

export const useFlowDiagramZoom = (
  viewportEl: Ref<HTMLElement | null>,
  canvasEl: Ref<HTMLElement | null>,
  zoom: ComputedRef<number>,
  zoomTo: (next: number) => void,
  enabled: MaybeRefOrGetter<boolean>
): UseFlowDiagramZoomReturn => {
  const zoomAt = async (next: number, clientX?: number, clientY?: number): Promise<void> => {
    const viewport = viewportEl.value
    const canvas = canvasEl.value
    if (!viewport || !canvas) {
      zoomTo(next)
      return
    }
    const box = viewport.getBoundingClientRect()
    const x = clientX ?? box.left + box.width / 2
    const y = clientY ?? box.top + box.height / 2
    const before = canvas.getBoundingClientRect()
    const from = zoom.value || 1
    const pointX = (x - before.left) / from
    const pointY = (y - before.top) / from
    zoomTo(next)
    await nextTick()
    const after = canvas.getBoundingClientRect()
    const to = zoom.value || 1
    viewport.scrollLeft += after.left + pointX * to - x
    viewport.scrollTop += after.top + pointY * to - y
  }

  return {
    zoomAt,
    onWheel: (event) => {
      if (!toValue(enabled) || !(event.ctrlKey || event.metaKey) || !event.deltaY) return false
      event.preventDefault()
      const delta = Math.max(-WHEEL_LIMIT, Math.min(WHEEL_LIMIT, event.deltaY))
      void zoomAt(zoom.value * Math.exp(-delta * WHEEL_RATE), event.clientX, event.clientY)
      return true
    },
    onKeydown: (event) => {
      if (!toValue(enabled) || event.target !== viewportEl.value) return false
      if (event.ctrlKey || event.metaKey || event.altKey) return false
      const next =
        event.key === '+' || event.key === '='
          ? zoom.value * KEY_FACTOR
          : event.key === '-'
            ? zoom.value / KEY_FACTOR
            : event.key === '0'
              ? 1
              : null
      if (next === null) return false
      event.preventDefault()
      void zoomAt(next)
      return true
    }
  }
}
