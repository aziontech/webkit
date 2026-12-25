import { nextTick, readonly, type Ref, ref, type ShallowRef, shallowRef, watch } from 'vue'

import {
  type DataGridBooleanLabels,
  type DataGridCell,
  type DataGridRowKeys,
  HEADER,
  parseCell,
  rawText
} from '../lib/grid-values'
import type { DataGridColumn } from '../types'
import type { UseDataGridCellsReturn } from './use-data-grid-cells'

type EditedCell = DataGridCell & { key: unknown; columnId: string }

export interface DataGridEditHost {
  rows: DataGridRowKeys
  record: (row: number) => Record<string, unknown> | undefined
  write: (event: Event, row: number, column: DataGridColumn, value: unknown) => void
  toggleRow: (row: number) => void
  focusActive: () => void
  move: (row: number, col: number) => void
  labels: () => DataGridBooleanLabels
  locale: () => string
}

export interface UseDataGridEditReturn {
  editing: Readonly<Ref<DataGridCell | null>>
  draft: Readonly<Ref<string>>
  invalid: Readonly<Ref<boolean>>
  isEditing: (row: number, col: number) => boolean
  startEdit: (event: Event, row: number, col: number, initial?: string) => void
  commit: (event: Event, step?: DataGridCell) => void
  onEditorKeydown: (event: KeyboardEvent) => void
  onEditorInput: (event: Event) => void
}

const focusEditor = (id: string, select: boolean): void => {
  const editor = document.getElementById(id) as HTMLInputElement | HTMLSelectElement | null
  editor?.focus()
  if (select && editor instanceof HTMLInputElement) editor.select()
}

const nextCell = (cell: DataGridCell, step: DataGridCell, count: number): DataGridCell => {
  const index = cell.row * count + cell.col + step.col
  return step.row
    ? { row: cell.row + step.row, col: cell.col }
    : { row: Math.floor(index / count), col: ((index % count) + count) % count }
}

const EDITOR_STEPS: Partial<Record<string, (event: KeyboardEvent) => DataGridCell>> = {
  Enter: () => ({ row: 1, col: 0 }),
  Tab: (event) => ({ row: 0, col: event.shiftKey ? -1 : 1 })
}

const editorKeydown = (
  event: KeyboardEvent,
  cancel: () => void,
  commit: (event: Event, step?: DataGridCell) => void
): void => {
  event.stopPropagation()
  if (event.isComposing || event.keyCode === 229) return
  const step = EDITOR_STEPS[event.key]
  if (event.key === 'Escape' || step) event.preventDefault()
  if (event.key === 'Escape') cancel()
  else if (step) commit(event, step(event))
}

const editTarget = (
  cells: UseDataGridCellsReturn,
  host: DataGridEditHost,
  row: number,
  col: number
): { column: DataGridColumn; entry: Record<string, unknown> } | null => {
  const column = cells.columnAt(col)
  const entry = host.record(row)
  if (!column || !entry) {
    if (col < cells.offset.value) host.toggleRow(row)
    return null
  }
  return cells.editable(column) ? { column, entry } : null
}

const readDraft = (
  host: DataGridEditHost,
  column: DataGridColumn,
  draft: string,
  previous: unknown
): { value: unknown; valid: boolean } =>
  column.type === 'select' && draft === rawText(previous)
    ? { value: previous, valid: true }
    : parseCell(column, draft, host.labels(), host.locale())

const followRecord = (
  editing: ShallowRef<EditedCell | null>,
  rowOf: (cell: EditedCell) => number,
  close: () => void
): void => {
  watch(
    () => editing.value && rowOf(editing.value),
    (row) => {
      if (row === null || !editing.value) return
      if (row < 0) close()
      else if (row !== editing.value.row) editing.value = { ...editing.value, row }
    }
  )
}

export function useDataGridEdit(
  cells: UseDataGridCellsReturn,
  host: DataGridEditHost
): UseDataGridEditReturn {
  const editing = shallowRef<EditedCell | null>(null)
  const draft = ref<string>('')
  const invalid = ref<boolean>(false)

  const close = (refocus = false): void => {
    editing.value = null
    invalid.value = false
    if (refocus) host.focusActive()
  }
  const cancel = (): void => close(true)
  const rowOf = (cell: EditedCell): number =>
    cells.columnAt(cell.col)?.id === cell.columnId ? host.rows.indexOf(cell.key, cell.row) : -1
  followRecord(editing, rowOf, close)

  const startEdit = (event: Event, row: number, col: number, initial?: string): void => {
    const target = row === HEADER ? null : editTarget(cells, host, row, col)
    if (!target) return
    const { column, entry } = target
    if (column.type === 'boolean') return host.write(event, row, column, !entry[column.id])
    editing.value = { row, col, key: host.rows.keyAt(row), columnId: column.id }
    invalid.value = false
    draft.value = initial ?? rawText(entry[column.id])
    void nextTick(() => focusEditor(`${cells.cellId(row, col)}-editor`, initial === undefined))
  }

  const commit = (event: Event, step?: DataGridCell): void => {
    const cell = editing.value
    if (!cell) return
    const windowBlurred = !step && !document.hasFocus()
    const row = rowOf(cell)
    const column = cells.columnAt(cell.col)
    const entry = host.record(row)
    if (!column || !entry) return close(windowBlurred)
    const result = readDraft(host, column, draft.value, entry[column.id])
    if (!result.valid && step) {
      invalid.value = true
      return
    }
    close(windowBlurred)
    if (result.valid) host.write(event, row, column, result.value)
    if (!step) return
    const next = nextCell({ row, col: cell.col }, step, cells.colCount.value)
    host.move(next.row, next.col)
  }

  return {
    editing: readonly(editing),
    draft: readonly(draft),
    invalid: readonly(invalid),
    isEditing: (row, col) => editing.value?.row === row && editing.value.col === col,
    startEdit,
    commit,
    onEditorKeydown: (event) => editorKeydown(event, cancel, commit),
    onEditorInput: (event) => {
      draft.value = (event.target as HTMLInputElement | HTMLSelectElement).value
      invalid.value = false
    }
  }
}
