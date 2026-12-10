import { computed, type Ref, ref, type WritableComputedRef } from 'vue'

import type { QueryEditorRow, QueryEditorTable } from '../types'

export interface QueryEditorDeleteEmits {
  table: (event: MouseEvent, table: QueryEditorTable) => void
  rows: (event: Event, table: QueryEditorTable, rows: QueryEditorRow[]) => void
}

export interface UseQueryEditorDeletesReturn {
  tablePendingDelete: Readonly<Ref<QueryEditorTable | null>>
  tableDeleteOpen: WritableComputedRef<boolean>
  rowsDeleteOpen: WritableComputedRef<boolean>
  rowsDeleteCount: Readonly<Ref<number>>
  rowsDeleteNoun: Readonly<Ref<string>>
  onTableAction: (event: Event, value: unknown, table: QueryEditorTable) => void
  confirmTableDelete: (event: MouseEvent) => void
  deleteRow: (event: MouseEvent, row: QueryEditorRow) => void
  deleteSelected: () => void
  confirmRowsDelete: (event: MouseEvent) => void
}

const writable = (source: Ref<boolean>) =>
  computed({
    get: () => source.value,
    set: (value: boolean) => {
      source.value = value
    }
  })

export function useQueryEditorDeletes(
  tableList: Ref<QueryEditorTable[]>,
  selectedTable: Readonly<Ref<QueryEditorTable | null>>,
  selectedKeys: Ref<string[]>,
  emits: QueryEditorDeleteEmits
): UseQueryEditorDeletesReturn {
  const tablePendingDelete = ref<QueryEditorTable | null>(null)
  const tableDeleteOpen = ref(false)
  const onTableAction = (_event: Event, value: unknown, table: QueryEditorTable) => {
    if (value !== 'delete') return
    tablePendingDelete.value = table
    tableDeleteOpen.value = true
  }
  const confirmTableDelete = (event: MouseEvent) => {
    const table = tablePendingDelete.value
    if (!table) return
    tableDeleteOpen.value = false
    emits.table(event, table)
  }

  const rowsPendingDelete = ref<string[]>([])
  const rowsDeleteOpen = ref(false)
  const rowsDeleteCount = computed(() => rowsPendingDelete.value.length)
  const rowsDeleteNoun = computed(() => (rowsDeleteCount.value === 1 ? 'row' : 'rows'))
  const askDeleteRows = (keys: string[]) => {
    if (!keys.length) return
    rowsPendingDelete.value = keys
    rowsDeleteOpen.value = true
  }
  const deleteRow = (_event: MouseEvent, row: QueryEditorRow) => askDeleteRows([row.__k])
  const deleteSelected = () => askDeleteRows([...selectedKeys.value])
  const confirmRowsDelete = (event: MouseEvent) => {
    const table = tableList.value.find((item) => item.id === selectedTable.value?.id)
    const keys = new Set(rowsPendingDelete.value)
    rowsDeleteOpen.value = false
    if (!table || !keys.size) return
    const rows = table.rows.filter((row) => keys.has(row.__k))
    if (rows.length) {
      table.rows = table.rows.filter((row) => !keys.has(row.__k))
      emits.rows(event, table, rows)
    }
    selectedKeys.value = selectedKeys.value.filter((key) => !keys.has(key))
  }

  return {
    tablePendingDelete: computed(() => tablePendingDelete.value),
    tableDeleteOpen: writable(tableDeleteOpen),
    rowsDeleteOpen: writable(rowsDeleteOpen),
    rowsDeleteCount,
    rowsDeleteNoun,
    onTableAction,
    confirmTableDelete,
    deleteRow,
    deleteSelected,
    confirmRowsDelete
  }
}
