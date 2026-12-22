import { useDebounceFn } from '@vueuse/core'
import {
  computed,
  type ComputedRef,
  nextTick,
  onMounted,
  onScopeDispose,
  type Ref,
  ref,
  watch
} from 'vue'

import { eventDirection } from '../../../../composables/use-direction'
import type { TableColumn } from '../../table/injection-key'
import type { DataTableHeader } from '../injection-key'
import { columnId, type ColumnLike, contentFloorOf, metaOf } from '../lib/column-meta'
import { columnContentMinWidths, RESIZE_FALLBACK_MIN_WIDTH } from '../lib/measure-columns'
import { renderedShares, roomFor } from '../lib/resize-room'
import { watchDeclaredWidths } from './use-data-table-declared-widths'

type PointerLike = MouseEvent | TouchEvent

export interface DataTableResizeOptions {
  root: Ref<HTMLElement | null>
  columns: () => TableColumn[]
  headers: ComputedRef<DataTableHeader[]>
  leadingCells: () => number
  skip: () => boolean
  headOnly: () => boolean
  skipLabels: () => boolean
  showingRows: () => boolean
  refit: () => unknown[]
  resizeWidths: Ref<Record<string, number>>
  commit: (event: PointerLike, column: { id: string; width: number }) => void
}

export interface UseDataTableResizeReturn {
  resizeWidths: Ref<Record<string, number>>
  shareWidths: ComputedRef<Record<string, number>>
  autoWidths: ComputedRef<Record<string, number>>
  floorWidths: ComputedRef<Record<string, number>>
  resizingColumnId: ComputedRef<string | null>
  startResize: (column: ColumnLike, event: MouseEvent | TouchEvent) => void
}

const pointX = (e: PointerLike): number =>
  'touches' in e ? (e.touches[0]?.clientX ?? 0) : e.clientX

const sameWidths = (a: Record<string, number>, b: Record<string, number>): boolean =>
  [...new Set([...Object.keys(a), ...Object.keys(b)])].every((id) => a[id] === b[id])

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

const measureAuto = (o: DataTableResizeOptions): Record<string, number> | null => {
  const root = o.root.value
  if (!root || o.skip()) return null
  const headCells = Array.from(root.querySelectorAll<HTMLElement>('th'))
  const next: Record<string, number> = {}
  const ids: string[] = []
  const cells: HTMLElement[] = []
  o.headers.value.forEach((header, index) => {
    const column = o.columns().find((c) => columnId(c) === header.column.id)
    const cell = headCells[index + o.leadingCells()]
    const floor = column ? contentFloorOf(column) : undefined
    if (!column || floor == null || column.width != null || !cell) return
    next[header.column.id] = floor
    ids.push(header.column.id)
    cells.push(cell)
  })
  columnContentMinWidths(cells, o.headOnly()).forEach((w, i) => {
    const id = ids[i] ?? ''
    next[id] = Math.max(next[id] ?? 0, w)
  })
  return next
}

const flexibleHeadCells = (
  o: DataTableResizeOptions,
  withMeasured = false
): { ids: string[]; cells: HTMLElement[] } => {
  const ids: string[] = []
  const cells: HTMLElement[] = []
  const root = o.root.value
  if (!root) return { ids, cells }
  const headCells = Array.from(root.querySelectorAll<HTMLElement>('th'))
  o.headers.value.forEach((header, index) => {
    const column = o.columns().find((c) => columnId(c) === header.column.id)
    const cell = headCells[index + o.leadingCells()]
    const flexible =
      column && (withMeasured || (column.width == null && contentFloorOf(column) == null))
    if (!flexible || column.type === 'action' || !cell) return
    ids.push(header.column.id)
    cells.push(cell)
  })
  return { ids, cells }
}

const measureLabels = (o: DataTableResizeOptions): Record<string, number> | null => {
  if (!o.root.value || o.skipLabels()) return null
  const { ids, cells } = flexibleHeadCells(o, true)
  const next: Record<string, number> = {}
  columnContentMinWidths(cells, true).forEach((w, i) => {
    next[ids[i] ?? ''] = w
  })
  return next
}

const measureSettled = (o: DataTableResizeOptions): Record<string, number> | null => {
  if (!o.root.value || o.skipLabels()) return null
  const { ids, cells } = flexibleHeadCells(o)
  const next: Record<string, number> = {}
  cells.forEach((cell, i) => {
    next[ids[i] ?? ''] = Math.round(cell.getBoundingClientRect().width)
  })
  return next
}

const floorOf = (
  labels: Record<string, number>,
  settled: Record<string, number>,
  showingRows: boolean
): Record<string, number> => {
  if (showingRows) return labels
  const floors = { ...labels }
  for (const [id, width] of Object.entries(settled)) floors[id] = Math.max(floors[id] ?? 0, width)
  return floors
}

const dragListeners = (
  onMove: (e: PointerLike) => void,
  onEnd: (e: PointerLike) => void
): (() => void) => {
  const doc = globalThis.document
  const end = (e: PointerLike): void => {
    onEnd(e)
    stop()
  }
  const stop = (): void => {
    doc.removeEventListener('mousemove', onMove)
    doc.removeEventListener('mouseup', end)
    doc.removeEventListener('touchmove', onMove)
    doc.removeEventListener('touchend', end)
    doc.removeEventListener('touchcancel', end)
  }
  doc.addEventListener('mousemove', onMove)
  doc.addEventListener('mouseup', end)
  doc.addEventListener('touchmove', onMove, { passive: false })
  doc.addEventListener('touchend', end)
  doc.addEventListener('touchcancel', end)
  return stop
}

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
  (headEl ? columnContentMinWidths([headEl])[0] : undefined) ?? RESIZE_FALLBACK_MIN_WIDTH

const watchAutoFit = (o: DataTableResizeOptions, measure: () => void): void => {
  const schedule = useDebounceFn(measure, 32)
  onMounted(() => {
    void nextTick(measure)
    const fonts = (globalThis.document as Document & { fonts?: { ready?: Promise<unknown> } }).fonts
    if (fonts?.ready) void fonts.ready.then(measure)
  })
  watch(o.refit, () => void schedule())
}

const columnFloors = (
  o: DataTableResizeOptions
): { floorWidths: ComputedRef<Record<string, number>>; measure: () => void } => {
  const floorWidths = ref<Record<string, number>>({})
  let labels: Record<string, number> = {}
  let settled: Record<string, number> = {}
  let settledApplied = false
  const apply = (next: Record<string, number>): void => {
    if (!sameWidths(next, floorWidths.value)) floorWidths.value = next
  }
  const measure = (): void => {
    labels = measureLabels(o) ?? labels
    if (!o.showingRows()) {
      settledApplied = Object.keys(settled).length > 0
      apply(floorOf(labels, settled, false))
      return
    }
    if (settledApplied) {
      settledApplied = false
      apply(labels)
      void nextTick(measure)
      return
    }
    settled = measureSettled(o) ?? settled
    apply(labels)
  }
  return { floorWidths: computed(() => floorWidths.value), measure }
}

const dragBounds = (
  room: ReturnType<typeof roomFor> | undefined,
  minWidth: number
): { maxWidth: number; fillWidth: number } => {
  const maxWidth = room?.maxWidth ?? Number.POSITIVE_INFINITY
  const stuck = room != null && Object.keys(room.shares).length === 0 && Number.isFinite(maxWidth)
  return { maxWidth, fillWidth: stuck ? maxWidth : minWidth }
}

export function useDataTableResize(o: DataTableResizeOptions): UseDataTableResizeReturn {
  const { resizeWidths } = o
  const autoWidths = ref<Record<string, number>>({})
  const floors = columnFloors(o)
  const resizingColumnId = ref<string | null>(null)
  const shareWidths = ref<Record<string, number>>({})
  const dragged = new Set<string>()
  let stopDrag: (() => void) | null = null
  watchAutoFit(o, () => {
    const next = measureAuto(o)
    if (next && !sameWidths(next, autoWidths.value)) autoWidths.value = next
    floors.measure()
  })
  releaseResetWidths(o, shareWidths, dragged, () => resizingColumnId.value !== null)
  const startResize = (column: ColumnLike, event: PointerLike): void => {
    const headEl = (event.currentTarget as HTMLElement | null)?.closest<HTMLElement>('th')
    const headerRow = headEl?.closest<HTMLElement>('tr')
    const startX = pointX(event)
    const sign = eventDirection(event) === 'rtl' ? -1 : 1
    const startWidth = startWidthOf(o, column, headEl, autoWidths.value)
    const room = headerRow
      ? roomFor(o, headerRow, column.id, dragged, floors.floorWidths.value)
      : undefined
    const { maxWidth, fillWidth } = dragBounds(room, minWidthOf(headEl))
    if (room) {
      resizeWidths.value = room.pins
      shareWidths.value = room.shares
    }
    resizingColumnId.value = column.id
    let moved = false
    stopDrag?.()
    stopDrag = dragListeners(
      (move) => {
        move.preventDefault()
        moved = true
        const wanted = Math.round(startWidth + sign * (pointX(move) - startX))
        const next = Math.max(fillWidth, Math.min(maxWidth, wanted))
        resizeWidths.value = { ...resizeWidths.value, [column.id]: next }
      },
      (end) => {
        if (headerRow) shareWidths.value = renderedShares(o, headerRow, shareWidths.value)
        resizingColumnId.value = null
        stopDrag = null
        const width = resizeWidths.value[column.id]
        if (moved) dragged.add(column.id)
        if (moved && width !== undefined) o.commit(end, { id: column.id, width })
      }
    )
    event.preventDefault()
  }
  onScopeDispose(() => stopDrag?.())
  return {
    resizeWidths,
    shareWidths: computed(() => shareWidths.value),
    autoWidths: computed(() => autoWidths.value),
    floorWidths: floors.floorWidths,
    resizingColumnId: computed(() => resizingColumnId.value),
    startResize
  }
}
