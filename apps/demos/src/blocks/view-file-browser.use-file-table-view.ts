import type { TableColumn } from '@aziontech/ui/data-table'
import {
  type CollectionPreferencesProps,
  type CollectionTableProps,
  useCollection
} from '@aziontech/ui/use-collection'
import { computed, type ComputedRef } from 'vue'

import type { FileBrowserCopy } from './view-file-browser.file-browser-copy'
import { fileColumnsOf, type FileRow } from './view-file-browser.file-rows'

type FileTableView = Pick<
  CollectionTableProps<FileRow, TableColumn>,
  | 'columns'
  | 'columnVisibility'
  | 'wrapLines'
  | 'striped'
  | 'density'
  | 'onUpdate:columnVisibility'
  | 'onColumnResize'
  | 'onColumnMove'
>

export interface UseFileTableViewReturn {
  tableView: ComputedRef<FileTableView>
  preferencesProps: ComputedRef<CollectionPreferencesProps>
}

export function useFileTableView(
  copy: () => FileBrowserCopy,
  storageKey = 'view-file-browser'
): UseFileTableViewReturn {
  const columns = computed(() => fileColumnsOf(copy()))
  const { tableProps, preferencesProps } = useCollection<FileRow>({
    columns,
    preferences: { storageKey }
  })
  const tableView = computed<FileTableView>(() => {
    const view = tableProps.value
    return {
      columns: view.columns,
      columnVisibility: view.columnVisibility,
      wrapLines: view.wrapLines,
      striped: view.striped,
      density: view.density,
      'onUpdate:columnVisibility': view['onUpdate:columnVisibility'],
      onColumnResize: view.onColumnResize,
      onColumnMove: view.onColumnMove
    }
  })
  return { tableView, preferencesProps }
}
