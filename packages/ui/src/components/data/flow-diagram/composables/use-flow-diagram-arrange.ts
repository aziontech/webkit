import { computed, type ComputedRef, readonly, type Ref, ref, shallowRef } from 'vue'

import type { MapBox } from '../lib/edge-route'
import type { FlowDiagramNodePosition } from '../types'
import { useFlowDiagramHistory } from './use-flow-diagram-history'

const GRID = 16

type Positions = Record<string, FlowDiagramNodePosition>

export interface UseFlowDiagramArrangeReturn {
  /** The node being dragged and where it is now; null when nothing is dragged. */
  dragged: ComputedRef<{ id: string; position: FlowDiagramNodePosition } | null>
  /** Whether the nodes are locked in place. */
  locked: Readonly<Ref<boolean>>
  /** Whether moved nodes land on the grid. */
  snapped: Readonly<Ref<boolean>>
  /** Whether there is a move to undo. */
  canUndo: ComputedRef<boolean>
  /** Whether any node was moved. */
  moved: ComputedRef<boolean>
  /** Where a node was moved to; null when it sits in its layout place. */
  offsetOf: (id: string) => FlowDiagramNodePosition | null
  /** Moves a node while it is dragged, or keeps its place when commit is true; null cancels the drag. */
  place: (id: string, position: FlowDiagramNodePosition | null, commit: boolean) => void
  /** Takes back the last move. */
  undo: () => void
  /** Brings back the last undone move. */
  redo: () => void
  /** Puts every node, or one node, back in its layout place. */
  reset: (id?: string) => void
  /** Locks or unlocks the nodes. */
  toggleLock: () => void
  /** Turns the grid on or off. */
  toggleSnap: () => void
}

const onGrid = (natural: number, offset: number): number =>
  Math.round((natural + offset) / GRID) * GRID - natural

export const useFlowDiagramArrange = (
  positions: Ref<Positions>,
  boxOf: (id: string) => MapBox | null
): UseFlowDiagramArrangeReturn => {
  const dragged = shallowRef<{ id: string; position: FlowDiagramNodePosition } | null>(null)
  const locked = ref(false)
  const snapped = ref(true)
  const { canUndo, commit, undo, redo } = useFlowDiagramHistory(positions)

  const offsetOf = (id: string): FlowDiagramNodePosition | null =>
    dragged.value?.id === id ? dragged.value.position : (positions.value[id] ?? null)

  let natural: FlowDiagramNodePosition | null = null
  const naturalOf = (id: string): FlowDiagramNodePosition | null => {
    const box = boxOf(id)
    const offset = offsetOf(id) ?? { x: 0, y: 0 }
    return box && { x: box.x - offset.x, y: box.y - offset.y }
  }
  const snap = (id: string, position: FlowDiagramNodePosition): FlowDiagramNodePosition => {
    if (dragged.value?.id !== id) natural = naturalOf(id)
    if (!snapped.value || !natural) return position
    return { x: onGrid(natural.x, position.x), y: onGrid(natural.y, position.y) }
  }

  return {
    dragged: computed(() => dragged.value),
    locked: readonly(locked),
    snapped: readonly(snapped),
    canUndo,
    moved: computed(() => Object.keys(positions.value).length > 0),
    offsetOf,
    place: (id, position, keep) => {
      const next = position && snap(id, position)
      dragged.value = next && !keep ? { id, position: next } : null
      if (next && keep) commit({ ...positions.value, [id]: next })
    },
    undo,
    redo,
    reset: (id) =>
      commit(
        id ? Object.fromEntries(Object.entries(positions.value).filter(([key]) => key !== id)) : {}
      ),
    toggleLock: () => {
      locked.value = !locked.value
    },
    toggleSnap: () => {
      snapped.value = !snapped.value
    }
  }
}
