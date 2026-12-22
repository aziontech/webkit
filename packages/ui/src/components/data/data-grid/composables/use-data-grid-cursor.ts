import {
  computed,
  type ComputedRef,
  nextTick,
  readonly,
  type Ref,
  type ShallowRef,
  shallowRef,
  watch
} from 'vue'

import {
  boundsOf,
  type DataGridBounds,
  type DataGridCell,
  type DataGridRowKeys,
  HEADER
} from '../lib/grid-values'
import type { UseDataGridCellsReturn } from './use-data-grid-cells'

type KeyedCell = DataGridCell & { key: unknown }

export interface UseDataGridCursorReturn {
  active: Readonly<Ref<DataGridCell>>
  bounds: ComputedRef<DataGridBounds>
  inRange: (row: number, col: number) => boolean
  isActive: (row: number, col: number) => boolean
  place: (active: DataGridCell, anchor?: DataGridCell) => void
  focusActive: () => void
  move: (row: number, col: number, extend?: boolean) => void
}

const keyedCell = (rows: DataGridRowKeys, { row, col }: DataGridCell): KeyedCell => ({
  row,
  col,
  key: rows.keyAt(row)
})

const followRow = (
  cell: ShallowRef<KeyedCell>,
  rows: DataGridRowKeys,
  cells: UseDataGridCellsReturn
): void => {
  const settled = (): KeyedCell => {
    const row = rows.indexOf(cell.value.key, cell.value.row)
    return keyedCell(rows, {
      row: row < 0 ? Math.min(cell.value.row, rows.count() - 1) : row,
      col: Math.min(cell.value.col, Math.max(cells.colCount.value - 1, 0))
    })
  }
  watch(
    settled,
    (next) => {
      const { row, col, key } = cell.value
      if (next.row !== row || next.col !== col || next.key !== key) cell.value = next
    },
    { immediate: true }
  )
}

export function useDataGridCursor(
  rows: DataGridRowKeys,
  cells: UseDataGridCellsReturn
): UseDataGridCursorReturn {
  const keyed = (cell: DataGridCell): KeyedCell => keyedCell(rows, cell)
  const active = shallowRef<KeyedCell>(keyed({ row: 0, col: 0 }))
  const anchor = shallowRef<KeyedCell>(active.value)
  const bounds = computed(() => boundsOf(anchor.value, active.value))
  const spans = computed<boolean>(
    () => anchor.value.row !== active.value.row || anchor.value.col !== active.value.col
  )

  followRow(active, rows, cells)
  followRow(anchor, rows, cells)

  const focusActive = (): void => {
    void nextTick(() => {
      document.getElementById(cells.cellId(active.value.row, active.value.col))?.focus()
    })
  }

  return {
    active: readonly(active),
    bounds,
    inRange: (row, col) =>
      spans.value &&
      row >= Math.max(bounds.value.top, 0) &&
      row <= bounds.value.bottom &&
      col >= bounds.value.start &&
      col <= bounds.value.end,
    isActive: (row, col) => active.value.row === row && active.value.col === col,
    place: (next, from) => {
      active.value = keyed(next)
      if (from) anchor.value = keyed(from)
    },
    focusActive,
    move: (row, col, extend = false) => {
      const count = cells.colCount.value
      if (!count) return
      active.value = keyed({
        row: Math.min(Math.max(row, HEADER), rows.count() - 1),
        col: Math.min(Math.max(col, 0), count - 1)
      })
      if (!extend || active.value.row === HEADER || anchor.value.row === HEADER)
        anchor.value = active.value
      focusActive()
    }
  }
}
