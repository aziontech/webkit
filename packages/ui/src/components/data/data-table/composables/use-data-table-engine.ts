import {
  type ColumnFiltersState,
  type ExpandedState,
  type TableOptions,
  useTable
} from '@tanstack/vue-table'
import { watch } from 'vue'

import type { DataTableColumnDef, DataTableEngine, DataTableRecord } from '../injection-key'
import { dataTableFeatures } from '../lib/table-features'
import { applyUpdater, keysToRecord, recordToKeys } from '../lib/table-state'
import type { UseDataTableStateReturn } from './use-data-table-state'

export interface DataTableEngineOptions {
  data: () => DataTableRecord[]
  columns: () => DataTableColumnDef[]
  rowKeyOf: (row: DataTableRecord) => string
  canSelect: (row: DataTableRecord) => boolean
  subRowsOf?: (row: DataTableRecord) => DataTableRecord[] | undefined
  manualSorting: () => boolean
  manualFiltering: () => boolean
  manualPagination: () => boolean
  rowCount: () => number | undefined
  columnFilters: () => ColumnFiltersState
  writeSelectedKeys: (keys: string[]) => void
  writeOpenKeys: (keys: string[]) => void
  state: UseDataTableStateReturn
}

type Options = TableOptions<typeof dataTableFeatures, DataTableRecord>

const stateOf = (o: DataTableEngineOptions): Options['state'] => {
  const s = o.state
  return {
    get sorting() {
      return s.sorting.value.value
    },
    get rowSelection() {
      return s.rowSelection.value.value
    },
    get columnVisibility() {
      return s.columnVisibility.value.value
    },
    get globalFilter() {
      return s.globalFilter.value.value
    },
    get pagination() {
      return s.pagination.value.value
    },
    get columnFilters() {
      return o.columnFilters()
    },
    get columnOrder() {
      return s.columnOrder.value.value
    },
    get expanded() {
      return s.expanded.value.value
    }
  }
}

const liveOptionsOf = (o: DataTableEngineOptions): Partial<Options> => ({
  data: o.data(),
  columns: o.columns(),
  manualSorting: o.manualSorting(),
  manualFiltering: o.manualFiltering(),
  manualPagination: o.manualPagination(),
  rowCount: o.rowCount(),
  state: { ...stateOf(o) }
})

const handlersOf = (
  o: DataTableEngineOptions,
  table: () => DataTableEngine | null
): Partial<Options> => {
  const s = o.state
  return {
    onSortingChange: (updater) => s.sorting.set(applyUpdater(updater, s.sorting.value.value)),
    onRowSelectionChange: (updater) => {
      const next = applyUpdater(updater, s.rowSelection.value.value)
      s.rowSelection.set(next)
      o.writeSelectedKeys(recordToKeys(next))
    },
    onColumnVisibilityChange: (updater) =>
      s.columnVisibility.set(applyUpdater(updater, s.columnVisibility.value.value)),
    onGlobalFilterChange: (updater) =>
      s.globalFilter.set(applyUpdater(updater, s.globalFilter.value.value)),
    onPaginationChange: (updater) =>
      s.writePagination(applyUpdater(updater, s.pagination.value.value)),
    onColumnFiltersChange: () => {},
    onColumnOrderChange: (updater) =>
      s.columnOrder.set(applyUpdater(updater, s.columnOrder.value.value)),
    onExpandedChange: (updater) => {
      const applied = applyUpdater<ExpandedState>(updater, s.expanded.value.value)
      const next =
        applied === true
          ? keysToRecord(
              table()
                ?.getCoreRowModel()
                .flatRows.map((row) => row.id) ?? []
            )
          : applied
      s.expanded.set(next)
      o.writeOpenKeys(recordToKeys(next))
    }
  }
}

export function useDataTableEngine(o: DataTableEngineOptions): DataTableEngine {
  let created: DataTableEngine | null = null
  const table = useTable<typeof dataTableFeatures, DataTableRecord>({
    features: dataTableFeatures,
    get data() {
      return o.data()
    },
    get columns() {
      return o.columns()
    },
    state: stateOf(o),
    getSubRows: o.subRowsOf,
    enableSubRowSelection: false,
    getRowId: (row) => o.rowKeyOf(row),
    enableRowSelection: (row) => o.canSelect(row.original),
    get manualSorting() {
      return o.manualSorting()
    },
    get manualPagination() {
      return o.manualPagination()
    },
    autoResetPageIndex: false,
    autoResetExpanded: false,
    get manualFiltering() {
      return o.manualFiltering()
    },
    get rowCount() {
      return o.rowCount()
    },
    ...handlersOf(o, () => created)
  })
  created = table
  watch(
    () => liveOptionsOf(o),
    (live) => table.setOptions((prev) => ({ ...prev, ...live })),
    { flush: 'sync' }
  )
  return table
}
