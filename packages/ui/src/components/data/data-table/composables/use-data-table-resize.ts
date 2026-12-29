import { computed, type ComputedRef, nextTick, onScopeDispose, type Ref, ref } from 'vue'

import { columnId, type ColumnLike, metaOf } from '../lib/column-meta'
import { columnContentMinWidth, RESIZE_FALLBACK_MIN_WIDTH } from '../lib/measure-columns'
import { dragListeners, headFor, headOf, type PointerLike, widthFollower } from '../lib/resize-drag'
import { renderedShares, roomFor, rowOverflows } from '../lib/resize-room'
import { watchDeclaredWidths } from './use-data-table-declared-widths'
import {
  type DataTableMeasureOptions,
  useDataTableMeasuredWidths
} from './use-data-table-measured-widths'

export interface DataTableResizeOptions extends DataTableMeasureOptions {
  resizeWidths: Ref<Record<string, number>>
  commit: (event: PointerLike | KeyboardEvent, column: { id: string; width: number }) => void
}

export interface UseDataTableResizeReturn {
  resizeWidths: Ref<Record<string, number>>
  shareWidths: ComputedRef<Record<string, number>>
  autoWidths: ComputedRef<Record<string, number>>
  floorWidths: ComputedRef<Record<string, number>>
  resizingColumnId: ComputedRef<string | null>
  keepsWidths: ComputedRef<boolean>
  startResize: (column: ColumnLike, event: MouseEvent | TouchEvent) => void
  stepResize: (
    column: ColumnLike,
    event: MouseEvent | TouchEvent | KeyboardEvent,
    step: number
  ) => void
}

const DRAG_SLOP = 4

const withoutKey = (widths: Record<string, number>, id: string): Record<string, number> =>
  Object.fromEntries(Object.entries(widths).filter(([key]) => key !== id))

const releaseResetWidths = (
  o: DataTableResizeOptions,
  shareWidths: Ref<Record<string, number>>,
  dragged: Set<string>,
  resizing: () => boolean
): void =>
  watchDeclaredWidths(o.columns, (id, width) => {
    if (resizing() || width === o.resizeWidths.value[id]) return
    dragged.delete(id)
    for (const widths of [o.resizeWidths, shareWidths])
      widths.value = dragged.size > 0 ? withoutKey(widths.value, id) : {}
  })

const startWidthOf = (
  o: DataTableResizeOptions,
  column: ColumnLike,
  headEl: HTMLElement | null | undefined,
  autoWidths: Record<string, number>
): number =>
  o.resizeWidths.value[column.id] ??
  headEl?.getBoundingClientRect().width ??
  o.columns().find((c) => columnId(c) === column.id)?.width ??
  autoWidths[column.id] ??
  (metaOf(column).grow ?? 1) * 150

const minWidthOf = (headEl: HTMLElement | null | undefined): number =>
  headEl ? columnContentMinWidth(headEl) : RESIZE_FALLBACK_MIN_WIDTH

const snapshotOf = (
  widths: Ref<Record<string, number>>,
  shares: Ref<Record<string, number>>,
  kept: Ref<boolean>
): (() => void) => {
  const before = { widths: widths.value, shares: shares.value, kept: kept.value }
  return () => {
    widths.value = before.widths
    shares.value = before.shares
    kept.value = before.kept
  }
}

const dragBounds = (
  room: ReturnType<typeof roomFor> | undefined,
  minWidth: number
): { maxWidth: number; fillWidth: number } => {
  const maxWidth = room?.maxWidth ?? Number.POSITIVE_INFINITY
  const stuck = room != null && Object.keys(room.shares).length === 0 && Number.isFinite(maxWidth)
  return { maxWidth, fillWidth: stuck ? maxWidth : minWidth }
}

interface ResizeState {
  resizingColumnId: Ref<string | null>
  shareWidths: Ref<Record<string, number>>
  keepsWidths: Ref<boolean>
  dragged: Set<string>
  startWidth: (column: ColumnLike, headEl: HTMLElement | null | undefined) => number
  openRoom: (
    column: ColumnLike,
    headEl: HTMLElement | null | undefined,
    headerRow: HTMLElement | null | undefined
  ) => (width: number) => number
}

const resizeStateOf = (
  o: DataTableResizeOptions,
  autoWidths: ComputedRef<Record<string, number>>,
  floorWidths: ComputedRef<Record<string, number>>
): ResizeState => {
  const shareWidths = ref<Record<string, number>>({})
  const keepsWidths = ref(false)
  const dragged = new Set<string>()
  return {
    resizingColumnId: ref(null),
    shareWidths,
    keepsWidths,
    dragged,
    startWidth: (column, headEl) => startWidthOf(o, column, headEl, autoWidths.value),
    openRoom: (column, headEl, headerRow) => {
      const room = headerRow
        ? roomFor(o, headerRow, column.id, dragged, floorWidths.value)
        : undefined
      const { maxWidth, fillWidth } = dragBounds(room, minWidthOf(headEl))
      if (room && headerRow) {
        keepsWidths.value = rowOverflows(headerRow)
        o.resizeWidths.value = room.pins
        shareWidths.value = room.shares
      }
      return (width) => Math.max(fillWidth, Math.min(maxWidth, width))
    }
  }
}

const useResizeDrag = (
  o: DataTableResizeOptions,
  { resizingColumnId, shareWidths, keepsWidths, dragged, startWidth, openRoom }: ResizeState
): UseDataTableResizeReturn['startResize'] => {
  const { resizeWidths } = o
  let stopDrag: (() => void) | null = null
  onScopeDispose(() => stopDrag?.())
  return (column, event) => {
    const { headEl, headerRow } = headOf(event)
    const widthAt = widthFollower(event, startWidth(column, headEl))
    const restore = snapshotOf(resizeWidths, shareWidths, keepsWidths)
    const clamp = openRoom(column, headEl, headerRow)
    resizingColumnId.value = column.id
    let moved = false
    stopDrag?.()
    stopDrag = dragListeners(
      (move) => {
        move.preventDefault()
        if (!moved && Math.abs(widthAt(move) - widthAt(event)) < DRAG_SLOP) return
        moved = true
        resizeWidths.value = { ...resizeWidths.value, [column.id]: clamp(widthAt(move)) }
      },
      (end) => {
        resizingColumnId.value = null
        stopDrag = null
        if (!moved) return restore()
        if (headerRow) shareWidths.value = renderedShares(o, headerRow, shareWidths.value)
        dragged.add(column.id)
        o.commit(end, { id: column.id, width: resizeWidths.value[column.id] ?? widthAt(event) })
      }
    )
    event.preventDefault()
  }
}

const stepResizeOf =
  (
    o: DataTableResizeOptions,
    { shareWidths, dragged, startWidth, openRoom }: ResizeState
  ): UseDataTableResizeReturn['stepResize'] =>
  (column, event, step) => {
    const headEl = headFor(o.root.value, column.id)
    const headerRow = headEl?.closest<HTMLElement>('tr')
    if (!headEl || !headerRow) return
    const from = Math.round(startWidth(column, headEl) + step)
    const width = openRoom(column, headEl, headerRow)(from)
    o.resizeWidths.value = { ...o.resizeWidths.value, [column.id]: width }
    dragged.add(column.id)
    void nextTick(() => {
      shareWidths.value = renderedShares(o, headerRow, shareWidths.value)
      o.commit(event, { id: column.id, width })
    })
  }

export function useDataTableResize(o: DataTableResizeOptions): UseDataTableResizeReturn {
  const { autoWidths, floorWidths } = useDataTableMeasuredWidths(o)
  const state = resizeStateOf(o, autoWidths, floorWidths)
  const { resizingColumnId, shareWidths, keepsWidths, dragged } = state
  releaseResetWidths(o, shareWidths, dragged, () => resizingColumnId.value !== null)
  return {
    resizeWidths: o.resizeWidths,
    shareWidths: computed(() => shareWidths.value),
    autoWidths,
    floorWidths,
    resizingColumnId: computed(() => resizingColumnId.value),
    keepsWidths: computed(() => keepsWidths.value),
    startResize: useResizeDrag(o, state),
    stepResize: stepResizeOf(o, state)
  }
}
