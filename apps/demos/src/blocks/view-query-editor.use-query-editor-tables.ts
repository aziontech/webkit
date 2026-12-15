import { computed, type ComputedRef, type MaybeRefOrGetter, type Ref, toValue, watch } from 'vue'

import type { QueryEditorTable } from './view-query-editor.types'

export function useQueryEditorTables(
  source: MaybeRefOrGetter<QueryEditorTable[]>,
  tableList: Ref<QueryEditorTable[]>,
  selectedTableId: MaybeRefOrGetter<string | null>
): ComputedRef<QueryEditorTable | null> {
  watch(
    () => toValue(source),
    (next) => {
      tableList.value = next.map((table) => ({ ...table, rows: [...table.rows] }))
    },
    { immediate: true }
  )
  return computed(
    () =>
      tableList.value.find((table) => table.id === toValue(selectedTableId)) ??
      tableList.value[0] ??
      null
  )
}
