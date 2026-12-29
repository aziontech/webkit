import { computed, type ComputedRef, type MaybeRefOrGetter, ref, toValue } from 'vue'

import type { FlowDiagramMapContext } from '../injection-key'
import type { FlowDiagramNodePosition } from '../types'

const THRESHOLD = 4
const STEP = 16
const BIG_STEP = 64
type Way = readonly [number, number]

const KEYS: Partial<Record<string, Way>> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1]
}
const BLOCKERS =
  'a, button, input, select, textarea, [role="menuitem"], [data-slot="flow-diagram-title-actions"]'

/** The way the move button's menu sends a node. */
export type FlowDiagramNodeStep = 'up' | 'down' | 'left' | 'right'

export interface UseFlowDiagramNodeMoveReturn {
  /** Whether the node is being dragged. */
  moving: ComputedRef<boolean>
  /** Starts a drag from the card or its move handle. */
  onPointerdown: (event: PointerEvent) => void
  /** Moves the node while the pointer is down. */
  onPointermove: (event: PointerEvent) => void
  /** Ends the drag and keeps the new place. */
  onPointerup: (event: PointerEvent) => void
  /** Moves the node with the arrow keys from its move handle; Escape cancels a drag. */
  onKeydown: (event: KeyboardEvent) => void
  /** Moves the node by one large step, from the move button's menu. */
  step: (direction: FlowDiagramNodeStep) => void
}

interface Start {
  pointer: number
  x: number
  y: number
  from: FlowDiagramNodePosition
  dragged: boolean
}

const startable = (event: PointerEvent): boolean => {
  const target = event.target
  if (event.button !== 0 || !(target instanceof Element)) return false
  if (target.closest('[data-slot="flow-diagram-move"]')) return true
  return event.pointerType === 'mouse' && !target.closest(BLOCKERS)
}

const startAt = (event: PointerEvent, from: FlowDiagramNodePosition): Start => ({
  pointer: event.pointerId,
  x: event.clientX,
  y: event.clientY,
  from,
  dragged: false
})

const draggedTo = (event: PointerEvent, start: Start, zoom: number): FlowDiagramNodePosition => ({
  x: Math.round(start.from.x + (event.clientX - start.x) / zoom),
  y: Math.round(start.from.y + (event.clientY - start.y) / zoom)
})

const KEY_OF: Record<FlowDiagramNodeStep, string> = {
  up: 'ArrowUp',
  down: 'ArrowDown',
  left: 'ArrowLeft',
  right: 'ArrowRight'
}

const stepped = (
  from: FlowDiagramNodePosition,
  [x, y]: Way,
  step: number
): FlowDiagramNodePosition => ({ x: from.x + x * step, y: from.y + y * step })

export const useFlowDiagramNodeMove = (
  id: MaybeRefOrGetter<string>,
  map: FlowDiagramMapContext
): UseFlowDiagramNodeMoveReturn => {
  const start = ref<Start | null>(null)
  const here = (): FlowDiagramNodePosition => map.offsetOf(toValue(id)) ?? { x: 0, y: 0 }
  const at = (event: PointerEvent, from: Start): FlowDiagramNodePosition =>
    draggedTo(event, from, map.zoom.value || 1)

  const moveBy = (way: Way | undefined, step: number): void => {
    if (way) map.place(toValue(id), stepped(here(), way, step), true)
  }

  return {
    moving: computed(() => Boolean(start.value?.dragged)),
    onPointerdown: (event) => {
      const current = start.value
      if (current?.dragged && current.pointer !== event.pointerId) return
      if (!map.movable.value || !startable(event)) return
      start.value = startAt(event, here())
    },
    onPointermove: (event) => {
      const from = start.value
      if (!from || from.pointer !== event.pointerId) return
      const far = Math.hypot(event.clientX - from.x, event.clientY - from.y) >= THRESHOLD
      if (!from.dragged && !far) return
      if (!from.dragged) {
        from.dragged = true
        if (event.isTrusted && event.currentTarget instanceof Element)
          event.currentTarget.setPointerCapture(event.pointerId)
      }
      event.preventDefault()
      map.place(toValue(id), at(event, from), false)
    },
    onPointerup: (event) => {
      const from = start.value
      if (!from || from.pointer !== event.pointerId) return
      start.value = null
      if (!from.dragged) return
      map.place(toValue(id), event.type === 'pointercancel' ? null : at(event, from), true)
    },
    onKeydown: (event) => {
      if (event.key === 'Escape' && start.value?.dragged) {
        start.value = null
        map.place(toValue(id), null, false)
        return
      }
      if (!(event.key in KEYS) || !map.movable.value) return
      event.preventDefault()
      moveBy(KEYS[event.key], event.shiftKey ? BIG_STEP : STEP)
    },
    step: (direction) => {
      if (map.movable.value) moveBy(KEYS[KEY_OF[direction]], BIG_STEP)
    }
  }
}
