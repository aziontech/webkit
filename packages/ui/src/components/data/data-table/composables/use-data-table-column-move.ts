import type { Table as TanstackTable } from '@tanstack/vue-table'
import { type ComputedRef, nextTick, onMounted, onScopeDispose, watch } from 'vue'

import { useAnnouncer } from '../../../../composables/use-announcer'
import { logicalArrowKey, resolveDirection } from '../../../../composables/use-direction'
import type { UseTranslateReturn } from '../../../../composables/use-translate'
import type { TableColumn, TableHeadCellMoveDirection } from '../../table/injection-key'
import type { DataTableFeatures, DataTableHeader, DataTableRecord } from '../injection-key'
import { columnId, isMovableColumn, stackedLabelOf } from '../lib/column-meta'

export interface DataTableColumnMove {
  id: string
  from: number
  to: number
  order: string[]
}

export interface DataTableColumnMoveOptions {
  table: TanstackTable<DataTableFeatures, DataTableRecord>
  headers: ComputedRef<DataTableHeader[]>
  columns: () => TableColumn[]
  stacked: ComputedRef<boolean>
  t: UseTranslateReturn['t']
  root: () => HTMLElement | null
  emit: (event: MouseEvent | KeyboardEvent, column: DataTableColumnMove) => void
}

export interface UseDataTableColumnMoveReturn {
  isMovable: (header: DataTableHeader) => boolean
  onMoveStart: (header: DataTableHeader, event: PointerEvent) => void
  onMoveKeydown: (header: DataTableHeader, event: KeyboardEvent) => void
  onMoveStep: (
    header: DataTableHeader,
    event: MouseEvent | KeyboardEvent,
    direction: TableHeadCellMoveDirection
  ) => void
  moveDirectionsOf: (header: DataTableHeader) => TableHeadCellMoveDirection[]
}

type Move = (event: MouseEvent | KeyboardEvent, id: string, toId: string) => boolean

const SIDES: TableHeadCellMoveDirection[] = ['start', 'end']
const KEY_OF: Record<TableHeadCellMoveDirection, string> = {
  start: 'ArrowLeft',
  end: 'ArrowRight'
}

const loadEngine = () => import('../lib/column-drag')

const runOf = (headers: DataTableHeader[], id: string): string[] => {
  const index = headers.findIndex((header) => header.column.id === id)
  const movable = (at: number): boolean => {
    const header = headers[at]
    return header !== undefined && isMovableColumn(header.column)
  }
  let start = index
  let end = index
  while (movable(start - 1)) start -= 1
  while (movable(end + 1)) end += 1
  return headers.slice(start, end + 1).map((header) => header.column.id)
}

const keyTarget = (run: string[], id: string, key: string): string | undefined => {
  const index = run.indexOf(id)
  if (key === 'ArrowLeft') return run[index - 1]
  if (key === 'ArrowRight') return run[index + 1]
  return key === 'Home' ? run[0] : run[run.length - 1]
}

const useMove = (o: DataTableColumnMoveOptions): Move => {
  const { announce } = useAnnouncer()
  return (event, id, toId) => {
    const order = o.table.getAllLeafColumns().map((column) => column.id)
    const visible = o.headers.value.map((header) => header.column.id)
    const moved = o.headers.value.find((header) => header.column.id === id)
    const at = order.indexOf(id)
    const target = order.indexOf(toId)
    if (!moved || target < 0 || at === target) return false
    order.splice(at, 1)
    order.splice(target, 0, id)
    const to = visible.indexOf(toId)
    o.table.setColumnOrder(order)
    o.emit(event, { id, from: visible.indexOf(id), to, order })
    announce(
      o.t('dataTable.columnMoved', {
        name: stackedLabelOf(moved.column),
        position: to + 1,
        total: visible.length
      })
    )
    return true
  }
}

const useColumnDrag = (
  o: DataTableColumnMoveOptions,
  move: Move
): ((header: DataTableHeader, event: PointerEvent) => void) => {
  const { announce } = useAnnouncer()
  let busy = false
  let stop: (() => void) | null = null
  onScopeDispose(() => stop?.())
  return (header, event) => {
    const head = event.target instanceof Element ? event.target.closest('th') : null
    const table = head?.closest('table')
    if (!head || !table || busy) return
    busy = true
    const id = header.column.id
    const release = (): void => {
      busy = false
    }
    void loadEngine().then(({ startColumnDrag }) => {
      stop = startColumnDrag(
        { table, head, startX: event.clientX },
        {
          drop: async (dropEvent, toId) => {
            if (move(dropEvent, id, toId)) await nextTick()
          },
          cancel: () => announce(o.t('dataTable.columnMoveCancelled')),
          end: release
        }
      )
    }, release)
  }
}

export function useDataTableColumnMove(
  o: DataTableColumnMoveOptions
): UseDataTableColumnMoveReturn {
  const move = useMove(o)
  watch(
    () => o.columns().map(columnId).join('|'),
    () => o.table.resetColumnOrder(true)
  )
  onMounted(() =>
    watch(
      () => o.headers.value.some((header) => isMovableColumn(header.column)),
      (movable) => {
        if (movable) void loadEngine()
      },
      { immediate: true }
    )
  )
  const targetOf = (header: DataTableHeader, key: string): string | undefined => {
    const id = header.column.id
    const toId = keyTarget(runOf(o.headers.value, id), id, key)
    return toId === id ? undefined : toId
  }
  const slide = (header: DataTableHeader, event: MouseEvent | KeyboardEvent, key: string): void => {
    const id = header.column.id
    const table = o.root()?.querySelector('table')
    const toId = targetOf(header, key)
    if (!table || !toId) return
    void loadEngine().then(({ slideColumns, gripOf }) =>
      slideColumns(table, async () => {
        if (!move(event, id, toId)) return
        await nextTick()
        gripOf(table, id)?.focus()
      })
    )
  }
  return {
    isMovable: (header) => !o.stacked.value && isMovableColumn(header.column),
    onMoveStart: useColumnDrag(o, move),
    onMoveKeydown: (header, event) => {
      event.preventDefault()
      slide(header, event, logicalArrowKey(event.key, resolveDirection(o.root())))
    },
    onMoveStep: (header, event, direction) => slide(header, event, KEY_OF[direction]),
    moveDirectionsOf: (header) =>
      SIDES.filter((side) => targetOf(header, KEY_OF[side]) !== undefined)
  }
}
