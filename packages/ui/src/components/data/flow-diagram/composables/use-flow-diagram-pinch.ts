import {
  computed,
  type ComputedRef,
  type MaybeRefOrGetter,
  onScopeDispose,
  ref,
  toValue
} from 'vue'

export interface UseFlowDiagramPinchReturn {
  /** Whether two fingers are zooming the canvas. */
  pinching: ComputedRef<boolean>
  /** Counts a finger down; true once two fingers pinch. */
  onPointerdown: (event: PointerEvent) => boolean
  /** Zooms while two fingers move apart or together; true when it handled the move. */
  onPointermove: (event: PointerEvent) => boolean
  /** Lifts a finger. */
  onPointerup: (event: PointerEvent) => void
}

interface Point {
  x: number
  y: number
}

const spreadOf = (points: Point[]): { distance: number; x: number; y: number } => {
  const [a, b] = points
  return {
    distance: Math.hypot(a.x - b.x, a.y - b.y) || 1,
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2
  }
}

export const useFlowDiagramPinch = (
  zoom: ComputedRef<number>,
  zoomAt: (next: number, clientX?: number, clientY?: number) => Promise<void>,
  enabled: MaybeRefOrGetter<boolean>
): UseFlowDiagramPinchReturn => {
  const fingers = new Map<number, Point>()
  const start = ref<{ distance: number; zoom: number } | null>(null)
  let frame = 0
  onScopeDispose(() => {
    if (frame) globalThis.cancelAnimationFrame(frame)
  })

  return {
    pinching: computed(() => start.value !== null),
    onPointerdown: (event) => {
      if (!toValue(enabled) || event.pointerType !== 'touch') return false
      fingers.set(event.pointerId, { x: event.clientX, y: event.clientY })
      if (fingers.size !== 2) return fingers.size > 2
      start.value = { distance: spreadOf([...fingers.values()]).distance, zoom: zoom.value }
      return true
    },
    onPointermove: (event) => {
      if (!fingers.has(event.pointerId)) return false
      fingers.set(event.pointerId, { x: event.clientX, y: event.clientY })
      const from = start.value
      if (!from || fingers.size !== 2) return false
      event.preventDefault()
      const { distance, x, y } = spreadOf([...fingers.values()])
      globalThis.cancelAnimationFrame(frame)
      frame = globalThis.requestAnimationFrame(
        () => void zoomAt((from.zoom * distance) / from.distance, x, y)
      )
      return true
    },
    onPointerup: (event) => {
      fingers.delete(event.pointerId)
      if (fingers.size < 2) start.value = null
    }
  }
}
