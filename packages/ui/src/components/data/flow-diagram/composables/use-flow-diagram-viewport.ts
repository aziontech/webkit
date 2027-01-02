import { computed, type ComputedRef, type Ref } from 'vue'

import { isTypingTarget } from '../../../../composables/use-shortcuts'
import { useFlowDiagramPan } from './use-flow-diagram-pan'
import type { UseFlowDiagramPathsReturn } from './use-flow-diagram-paths'
import { useFlowDiagramPinch } from './use-flow-diagram-pinch'
import { useFlowDiagramZoom } from './use-flow-diagram-zoom'

const PANE_IGNORES =
  '[data-slot="flow-diagram-node"], a, button, input, select, textarea, [role="menuitem"]'
const ESCAPE_IGNORES = '[data-slot="flow-diagram-title-actions"], [data-slot="flow-diagram-move"]'

export interface UseFlowDiagramViewportOptions {
  /** The measured map. */
  measured: Pick<
    UseFlowDiagramPathsReturn,
    'zoom' | 'zoomTo' | 'ready' | 'row' | 'overflowing' | 'fit'
  >
  /** Whether the diagram shows its controls, which turns zoom on. */
  controls: () => boolean
  /** Zooms to the selected node. */
  focusSelection: () => void
  /** Whether a move can be undone with the keyboard: the diagram is movable and shortcuts are on. */
  undoable: () => boolean
  /** Takes back the last move. */
  undo: () => void
  /** Brings back the last undone move. */
  redo: () => void
}

export interface UseFlowDiagramViewportReturn {
  /** Whether the graph pans by dragging its canvas. */
  pannable: ComputedRef<boolean>
  /** Whether the graph zooms. */
  zoomable: ComputedRef<boolean>
  /** Whether the canvas is being dragged or pinched. */
  panning: ComputedRef<boolean>
  /** Whether the viewport is a focusable named region. */
  focusable: ComputedRef<boolean>
  /** Zooms to a factor around the centre of the box. */
  zoomCentre: (next: number) => void
  /** Starts a pan, or a pinch with a second finger. */
  onPointerdown: (event: PointerEvent) => void
  /** Moves or zooms the canvas. */
  onPointermove: (event: PointerEvent) => void
  /** Ends a pan or a pinch. */
  onPointerup: (event: PointerEvent) => void
  /** Zooms with Control or Command and the wheel, or pans sideways. */
  onWheel: (event: WheelEvent) => void
  /** Escape clears the selection; the keys undo, fit, zoom and pan. */
  onKeydown: (event: KeyboardEvent) => void
  /** A click on the empty canvas clears the selection, unless it ended a pan. */
  onClick: (event: MouseEvent) => void
}

const undoKey = (event: KeyboardEvent): 'undo' | 'redo' | null => {
  if (!(event.ctrlKey || event.metaKey) || event.altKey) return null
  const key = event.key.toLowerCase()
  if (key === 'z') return event.shiftKey ? 'redo' : 'undo'
  return key === 'y' && !event.shiftKey ? 'redo' : null
}

const viewKeys = (
  event: KeyboardEvent,
  fit: () => void,
  options: UseFlowDiagramViewportOptions
): (() => void) | null => {
  if (!event.shiftKey) return null
  return event.code === 'Digit1' ? fit : event.code === 'Digit2' ? options.focusSelection : null
}

const clearSelection = (
  selectedKey: Ref<string | null>,
  target: EventTarget | null,
  ignores: string
): void => {
  if (!selectedKey.value || (target instanceof Element && target.closest(ignores))) return
  selectedKey.value = null
}

const runKey = (event: KeyboardEvent, run: (() => void) | null): boolean => {
  if (!run) return false
  event.preventDefault()
  run()
  return true
}

export const useFlowDiagramViewport = (
  viewportEl: Ref<HTMLElement | null>,
  canvasEl: Ref<HTMLElement | null>,
  selectedKey: Ref<string | null>,
  options: UseFlowDiagramViewportOptions
): UseFlowDiagramViewportReturn => {
  const { zoom, zoomTo, ready, row, overflowing, fit } = options.measured
  const pannable = computed(() => ready.value && row.value && overflowing.value)
  const zoomable = computed(() => options.controls() && ready.value && row.value)
  const pan = useFlowDiagramPan(viewportEl, pannable)
  const zooming = useFlowDiagramZoom(viewportEl, canvasEl, zoom, zoomTo, zoomable)
  const pinch = useFlowDiagramPinch(zoom, zooming.zoomAt, zoomable)

  const clearFrom = (target: EventTarget | null, ignores: string): void =>
    clearSelection(selectedKey, target, ignores)
  const onCanvasKey = (event: KeyboardEvent): boolean =>
    event.target === viewportEl.value &&
    zoomable.value &&
    runKey(event, viewKeys(event, fit, options))
  const onUndoKey = (event: KeyboardEvent): boolean => {
    const action = undoKey(event)
    const target = event.target instanceof Element ? event.target : null
    return (
      Boolean(action && options.undoable() && !isTypingTarget(target)) &&
      runKey(event, action && options[action])
    )
  }

  return {
    pannable,
    zoomable,
    panning: computed(() => pan.panning.value || pinch.pinching.value),
    focusable: computed(() => overflowing.value || zoomable.value),
    zoomCentre: (next) => void zooming.zoomAt(next),
    onPointerdown: (event) => {
      if (pinch.onPointerdown(event)) pan.cancel()
      else pan.onPointerdown(event)
    },
    onPointermove: (event) => {
      if (!pinch.onPointermove(event)) pan.onPointermove(event)
    },
    onPointerup: (event) => {
      pinch.onPointerup(event)
      pan.onPointerup(event)
    },
    onWheel: (event) => {
      if (!zooming.onWheel(event)) pan.onWheel(event)
    },
    onKeydown: (event) => {
      if (event.key === 'Escape') {
        clearFrom(event.target, ESCAPE_IGNORES)
        return
      }
      if (onUndoKey(event) || onCanvasKey(event) || zooming.onKeydown(event)) return
      pan.onKeydown(event)
    },
    onClick: (event) => {
      if (!pan.consumeDrag()) clearFrom(event.target, PANE_IGNORES)
    }
  }
}
