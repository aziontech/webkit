import { computed, type ComputedRef, type MaybeRefOrGetter, toValue } from 'vue'

import type { QueryEditorTable } from './view-query-editor.types'

export function useQueryEditorTables(
  source: MaybeRefOrGetter<QueryEditorTable[]>,
  selectedTableId: MaybeRefOrGetter<string | null>
): ComputedRef<QueryEditorTable | null> {
  return computed(() => {
    const tables = toValue(source)
    return tables.find((table) => table.id === toValue(selectedTableId)) ?? tables[0] ?? null
  })
}
