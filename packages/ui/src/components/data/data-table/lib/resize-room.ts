import type { TableColumn } from '../../table/injection-key'
import type { DataTableHeader } from '../injection-key'
import { columnId, metaOf, shareFloorOf } from './column-meta'

export interface ResizeRoomHost {
  columns: () => TableColumn[]
  headers: { value: DataTableHeader[] }
  leadingCells: () => number
  resizeWidths: { value: Record<string, number> }
}

const settleAround = (
  o: ResizeRoomHost,
  headerRow: HTMLElement,
  columnIdToResize: string,
  dragged: Set<string>,
  keepChosen = true
): { pins: Record<string, number>; shares: Record<string, number> } => {
  const cells = Array.from(headerRow.querySelectorAll<HTMLElement>('th'))
  const pins = { ...o.resizeWidths.value }
  const shares: Record<string, number> = {}
  const at = o.headers.value.findIndex((header) => header.column.id === columnIdToResize)
  o.headers.value.forEach((header, index) => {
    const id = header.column.id
    const meta = metaOf(header.column)
    if (meta.frozen || meta.type === 'action') return
    const cell = cells[index + o.leadingCells()]
    const width = cell ? cell.getBoundingClientRect().width : 0
    const chosen =
      keepChosen && (dragged.has(id) || o.columns().find((c) => columnId(c) === id)?.width != null)
    if (index > at && !chosen) {
      delete pins[id]
      if (width) shares[id] = Math.floor(width)
    } else if (pins[id] == null && width) pins[id] = Math.floor(width)
  })
  return { pins, shares }
}

const scrollBoxOf = (el: HTMLElement): HTMLElement | null => {
  let node = el.parentElement
  while (node) {
    const overflow = globalThis.getComputedStyle(node).overflowX
    if (overflow === 'auto' || overflow === 'scroll') return node
    node = node.parentElement
  }
  return null
}

export const rowOverflows = (headerRow: HTMLElement): boolean => {
  const box = scrollBoxOf(headerRow)
  return box != null && box.scrollWidth > box.clientWidth + 1
}

const maxWidthOf = (
  o: ResizeRoomHost,
  headerRow: HTMLElement,
  resizedId: string,
  pins: Record<string, number>,
  shares: Record<string, number>,
  floors: Record<string, number>
): number => {
  const box = scrollBoxOf(headerRow)
  if (!box || rowOverflows(headerRow)) return Number.POSITIVE_INFINITY
  const ids = new Map(o.headers.value.map((header, i) => [i + o.leadingCells(), header.column.id]))
  const taken = Array.from(headerRow.querySelectorAll<HTMLElement>('th')).reduce((sum, cell, i) => {
    const id = ids.get(i)
    if (id === resizedId) return sum
    const share = id == null ? undefined : shares[id]
    if (id != null && share != null) {
      const declared = o.columns().find((c) => columnId(c) === id)?.minWidth ?? 0
      return sum + shareFloorOf(share, declared, floors[id] ?? 0)
    }
    return (
      sum + ((id == null ? undefined : pins[id]) ?? Math.ceil(cell.getBoundingClientRect().width))
    )
  }, 0)
  return Math.floor(box.clientWidth - taken)
}

export const renderedShares = (
  o: ResizeRoomHost,
  headerRow: HTMLElement,
  shares: Record<string, number>
): Record<string, number> => {
  const cells = Array.from(headerRow.querySelectorAll<HTMLElement>('th'))
  const next = { ...shares }
  o.headers.value.forEach((header, index) => {
    const cell = cells[index + o.leadingCells()]
    if (next[header.column.id] != null && cell)
      next[header.column.id] = Math.floor(cell.getBoundingClientRect().width)
  })
  return next
}

export const roomFor = (
  o: ResizeRoomHost,
  headerRow: HTMLElement,
  resizedId: string,
  dragged: Set<string>,
  floors: Record<string, number>
): { pins: Record<string, number>; shares: Record<string, number>; maxWidth: number } => {
  const room = (r: { pins: Record<string, number>; shares: Record<string, number> }): number =>
    maxWidthOf(o, headerRow, resizedId, r.pins, r.shares, floors)
  const settled = settleAround(o, headerRow, resizedId, dragged)
  const stuck = Object.keys(settled.shares).length === 0 && Number.isFinite(room(settled))
  const next = stuck ? settleAround(o, headerRow, resizedId, dragged, false) : settled
  return { ...next, maxWidth: room(next) }
}
