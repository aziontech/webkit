import { computed, type ComputedRef, type MaybeRefOrGetter, type Ref, ref, toValue } from 'vue'

const THRESHOLD = 4
const KEY_STEP = 40
const KEYS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1]
}
const BLOCKERS =
  '[data-slot="flow-diagram-node"], a, button, input, select, textarea, [role="menuitem"]'

export interface UseFlowDiagramPanReturn {
  /** Whether the canvas is being dragged. */
  panning: ComputedRef<boolean>
  /** Starts a pan from the empty canvas. */
  onPointerdown: (event: PointerEvent) => void
  /** Moves the canvas while the pointer is down. */
  onPointermove: (event: PointerEvent) => void
  /** Ends the pan. */
  onPointerup: (event: PointerEvent) => void
  /** Pans sideways on a horizontal swipe or Shift and the wheel; a vertical wheel scrolls the page. */
  onWheel: (event: WheelEvent) => void
  /** Pans with the arrow keys while the canvas holds focus. */
  onKeydown: (event: KeyboardEvent) => void
  /** Whether the last press moved the canvas, so its click is not a click on the canvas. */
  consumeDrag: () => boolean
  /** Stops a pan, as when a second finger starts a pinch. */
  cancel: () => void
}

interface Start {
  pointer: number
  x: number
  y: number
  left: number
  top: number
  dragged: boolean
}

const panSideways = (viewport: HTMLElement | null, event: WheelEvent): void => {
  const sideways = event.shiftKey ? event.deltaY || event.deltaX : event.deltaX
  if (!viewport || !sideways) return
  if (!event.shiftKey && Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return
  event.preventDefault()
  viewport.scrollLeft += sideways
}

const panWithKeys = (viewport: HTMLElement | null, event: KeyboardEvent): void => {
  const move = KEYS[event.key]
  if (!viewport || !move || event.target !== viewport) return
  event.preventDefault()
  viewport.scrollBy({ left: move[0] * KEY_STEP, top: move[1] * KEY_STEP })
}

export const useFlowDiagramPan = (
  viewportEl: Ref<HTMLElement | null>,
  enabled: MaybeRefOrGetter<boolean>
): UseFlowDiagramPanReturn => {
  const start = ref<Start | null>(null)
  let dragged = false

  return {
    panning: computed(() => Boolean(start.value?.dragged)),
    onPointerdown: (event) => {
      dragged = false
      const viewport = viewportEl.value
      const target = event.target
      if (!toValue(enabled) || !viewport || event.button !== 0) return
      if (!(target instanceof Element) || target.closest(BLOCKERS)) return
      start.value = {
        pointer: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        left: viewport.scrollLeft,
        top: viewport.scrollTop,
        dragged: false
      }
    },
    onPointermove: (event) => {
      const from = start.value
      const viewport = viewportEl.value
      if (!from || !viewport || from.pointer !== event.pointerId) return
      const dx = event.clientX - from.x
      const dy = event.clientY - from.y
      if (!from.dragged && Math.hypot(dx, dy) < THRESHOLD) return
      if (!from.dragged) {
        from.dragged = true
        dragged = true
        if (event.isTrusted) viewport.setPointerCapture(event.pointerId)
      }
      event.preventDefault()
      viewport.scrollLeft = from.left - dx
      viewport.scrollTop = from.top - dy
    },
    onPointerup: (event) => {
      if (start.value?.pointer === event.pointerId) start.value = null
    },
    onWheel: (event) => {
      if (toValue(enabled)) panSideways(viewportEl.value, event)
    },
    onKeydown: (event) => {
      if (toValue(enabled)) panWithKeys(viewportEl.value, event)
    },
    cancel: () => {
      dragged = Boolean(start.value)
      start.value = null
    },
    consumeDrag: () => {
      const was = dragged
      dragged = false
      return was
    }
  }
}
