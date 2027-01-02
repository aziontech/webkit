import {
  type CollectionPropertyFilterProps,
  type FilteringProperty,
  matchesQuery,
  type PropertyFilterQuery
} from '@aziontech/ui/use-collection'
import { computed, type ComputedRef, type MaybeRefOrGetter, type Ref, toValue } from 'vue'

import type { FileBrowserCopy } from './view-file-browser.file-browser-copy'
import type { FileRow } from './view-file-browser.file-rows'

export interface UseFileFilterReturn {
  filterProperties: ComputedRef<FilteringProperty[]>
  filtered: ComputedRef<boolean>
  filteredRows: ComputedRef<FileRow[]>
  propertyFilterProps: ComputedRef<CollectionPropertyFilterProps>
}

export const fileFilterOf = (text = ''): PropertyFilterQuery => ({
  tokens: text ? [{ operator: ':', value: text }] : [],
  operation: 'and'
})

export function useFileFilter(
  query: Ref<PropertyFilterQuery>,
  rows: MaybeRefOrGetter<FileRow[]>,
  copy: MaybeRefOrGetter<FileBrowserCopy>
): UseFileFilterReturn {
  const filterProperties = computed<FilteringProperty[]>(() => {
    const text = toValue(copy)
    return [
      { key: 'name', label: text.columnName },
      {
        key: 'kind',
        label: text.filterType,
        options: [
          { value: 'folder', label: text.kindFolder },
          { value: 'file', label: text.kindFile }
        ]
      },
      { key: 'modifiedAt', label: text.columnModified, type: 'date' }
    ]
  })
  const filtered = computed(
    () =>
      query.value.tokens.length > 0 ||
      (query.value.groups ?? []).some((group) => group.tokens.length > 0)
  )
  const matches = (row: FileRow) =>
    row.kind !== 'parent' &&
    matchesQuery({ ...row, bytes: String(row.bytes) }, query.value, filterProperties.value, [
      'name',
      'bytes',
      'modifiedAt'
    ])
  const filteredRows = computed(() =>
    filtered.value ? toValue(rows).filter(matches) : toValue(rows)
  )
  const propertyFilterProps = computed<CollectionPropertyFilterProps>(() => ({
    query: query.value,
    properties: filterProperties.value,
    totalCount: filteredRows.value.filter((row) => row.kind !== 'parent').length,
    showOperations: true,
    freeText: true,
    'onUpdate:query': (next: PropertyFilterQuery) => {
      query.value = next
    }
  }))
  return { filterProperties, filtered, filteredRows, propertyFilterProps }
}
