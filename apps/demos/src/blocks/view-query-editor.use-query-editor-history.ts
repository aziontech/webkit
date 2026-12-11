import { computed, type ComputedRef, type MaybeRefOrGetter, ref, toValue, watch } from 'vue'

import type { QueryEditorHistoryEntry } from './view-query-editor.types'

export interface UseQueryEditorHistoryReturn {
  historyList: ComputedRef<QueryEditorHistoryEntry[]>
  removeHistory: (id: string) => void
}

export function useQueryEditorHistory(
  source: MaybeRefOrGetter<QueryEditorHistoryEntry[]>
): UseQueryEditorHistoryReturn {
  const entries = ref<QueryEditorHistoryEntry[]>([])
  watch(
    () => toValue(source),
    (next) => {
      entries.value = [...next]
    },
    { immediate: true }
  )
  const removeHistory = (id: string) => {
    entries.value = entries.value.filter((entry) => entry.id !== id)
  }
  return { historyList: computed(() => entries.value), removeHistory }
}
