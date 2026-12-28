import { computed, type Ref, ref, watch, type WritableComputedRef } from 'vue'

import type { QueryEditorHistoryEntry, QueryEditorRow, QueryEditorTable } from './view-query-editor.types'

/** What the delete dialog asks about: a table, rows of a table or a past query. */
export type QueryEditorDeletion =
  | { type: 'table'; table: QueryEditorTable }
  | { type: 'rows'; table: QueryEditorTable; rows: QueryEditorRow[] }
  | { type: 'query'; entry: QueryEditorHistoryEntry }

export interface UseQueryEditorDeletesOptions {
  /** The tables the app passes. */
  tables: () => QueryEditorTable[]
  /** The past queries the app passes. */
  history: () => QueryEditorHistoryEntry[]
  /** The table on screen. */
  selectedTable: Readonly<Ref<QueryEditorTable | null>>
  /** The selected row keys; deleted rows leave them. */
  selectedKeys: Ref<string[]>
  /** The delete request is in flight. */
  deleting: () => boolean
  /** Why the delete was refused. */
  deleteError: () => string
  /** Sends a confirmed delete to the app. */
  send: (event: Event, deletion: QueryEditorDeletion) => void
}

export interface UseQueryEditorDeletesReturn {
  /** What the dialog asks about. */
  deletion: Readonly<Ref<QueryEditorDeletion | null>>
  /** Whether the delete dialog is open. */
  deleteOpen: WritableComputedRef<boolean>
  /** Why the delete the open dialog sent was refused. */
  deleteFailure: Readonly<Ref<string>>
  /** Routes a table menu choice. */
  onTableAction: (event: Event, value: unknown, table: QueryEditorTable) => void
  /** Asks about one row. */
  deleteRow: (event: MouseEvent, row: QueryEditorRow) => void
  /** Asks about the selected rows. */
  deleteSelected: () => void
  /** Asks about a past query. */
  deleteQuery: (entry: QueryEditorHistoryEntry) => void
  /** Sends the delete; the dialog closes when it ends or the item leaves the data. */
  confirmDelete: (event: Event) => void
}

export function useQueryEditorDeletes(
  options: UseQueryEditorDeletesOptions
): UseQueryEditorDeletesReturn {
  const deletion = ref<QueryEditorDeletion | null>(null)
  const open = ref(false)
  const failure = ref('')

  const listed = computed(() => {
    const target = deletion.value
    if (!target) return false
    if (target.type === 'query')
      return options.history().some((entry) => entry.id === target.entry.id)
    const table = options.tables().find((item) => item.id === target.table.id)
    if (target.type === 'table' || !table) return Boolean(table)
    const keys = new Set(table.rows.map((row) => row.__k))
    return target.rows.some((row) => keys.has(row.__k))
  })

  const ask = (target: QueryEditorDeletion) => {
    deletion.value = target
    failure.value = ''
    open.value = true
  }
  const close = () => {
    if (!open.value) return
    open.value = false
    if (deletion.value?.type !== 'rows') return
    const keys = new Set(deletion.value.rows.map((row) => row.__k))
    options.selectedKeys.value = options.selectedKeys.value.filter((key) => !keys.has(key))
  }
  watch([options.deleting, options.deleteError], ([busy, error], [wasBusy]) => {
    failure.value = busy || !open.value ? '' : error
    if (wasBusy && !busy && !error) close()
  })
  watch(listed, (still) => {
    if (!still) close()
  })

  const askRows = (keys: string[]) => {
    const table = options.selectedTable.value
    const rows = table?.rows.filter((row) => keys.includes(row.__k)) ?? []
    if (table && rows.length) ask({ type: 'rows', table, rows })
  }

  return {
    deletion: computed(() => deletion.value),
    deleteOpen: computed({
      get: () => open.value,
      set: (value: boolean) => {
        open.value = value
      }
    }),
    deleteFailure: computed(() => failure.value),
    onTableAction: (_event, value, table) => {
      if (value === 'delete') ask({ type: 'table', table })
    },
    deleteRow: (_event, row) => askRows([row.__k]),
    deleteSelected: () => askRows(options.selectedKeys.value),
    deleteQuery: (entry) => ask({ type: 'query', entry }),
    confirmDelete: (event) => {
      if (deletion.value && !options.deleting()) options.send(event, deletion.value)
    }
  }
}
