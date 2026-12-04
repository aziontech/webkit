import type { Table as TanstackTable } from '@tanstack/vue-table'
import { computed, shallowRef, watch } from 'vue'

import type {
  DataTablePagingContext,
  DataTablePagingOptions,
  DataTableRecord
} from '../injection-key'
import type { UseDataTableStateReturn } from './use-data-table-state'

export interface DataTablePagingHost {
  table: TanstackTable<DataTableRecord>
  state: UseDataTableStateReturn
  records: () => DataTableRecord[]
  lean: () => boolean
}

export interface UseDataTablePagingReturn extends DataTablePagingContext {
  manualPagination: () => boolean
  rowCount: () => number | undefined
}

export function useDataTablePaging(host: DataTablePagingHost): UseDataTablePagingReturn {
  const { table, state } = host
  const source = shallowRef<(() => DataTablePagingOptions) | null>(null)
  const options = computed<DataTablePagingOptions | null>(() => source.value?.() ?? null)
  const active = computed<boolean>(() => options.value !== null)
  const manual = computed<boolean>(() => options.value?.manual ?? false)
  const total = computed<number>(() => {
    const given = options.value?.total
    if (manual.value && given !== undefined) return given
    return host.lean() ? host.records().length : table.getFilteredRowModel().rows.length
  })
  const clientPaged = (): boolean => active.value && !manual.value
  watch(
    [
      () => state.sorting.value.value,
      () => state.globalFilter.value.value,
      () => state.filters.value.value
    ],
    () => {
      if (clientPaged() && state.pagination.value.value.pageIndex !== 0) table.setPageIndex(0)
    },
    { flush: 'sync' }
  )
  watch([total, () => state.pagination.value.value.pageSize], ([count, size]) => {
    if (!clientPaged()) return
    const last = Math.max(0, Math.ceil(count / size) - 1)
    if (state.pagination.value.value.pageIndex > last) table.setPageIndex(last)
  })
  return {
    active,
    options,
    page: computed<number>(() => state.pagination.value.value.pageIndex + 1),
    pageSize: computed<number>(() => state.pagination.value.value.pageSize),
    total,
    setPage: (page) => table.setPageIndex(page - 1),
    setPageSize: (size) => table.setPageSize(size),
    register: (next) => {
      source.value = next
      return () => {
        if (source.value === next) source.value = null
      }
    },
    manualPagination: () => !active.value || manual.value,
    rowCount: () => (manual.value ? options.value?.total : undefined)
  }
}
