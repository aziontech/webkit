import type { SortingState } from '@tanstack/vue-table'
import { watch } from 'vue'

import { useAnnouncer } from '../../../../composables/use-announcer'
import { useTranslate } from '../../../../composables/use-translate'
import * as en from '../../../../locales/en'
import type { UseDataTableStateReturn } from './use-data-table-state'

const directionOf = (sorting: SortingState): 'ascending' | 'descending' | null => {
  const [first] = sorting
  if (!first) return null
  return first.desc ? 'descending' : 'ascending'
}

export function useDataTableAnnounce(
  state: Pick<UseDataTableStateReturn, 'sorting' | 'rowSelection'>
): void {
  const { announce } = useAnnouncer()
  const { t } = useTranslate({ tableSortButton: en.tableSortButton, table: en.table })

  watch(
    () => {
      const [first] = state.sorting.value.value
      return first ? `${first.id}:${first.desc ? 'desc' : 'asc'}` : ''
    },
    () => {
      const direction = directionOf(state.sorting.value.value)
      announce(t(direction ? `tableSortButton.${direction}` : 'tableSortButton.cleared'))
    }
  )

  watch(
    () => Object.values(state.rowSelection.value.value).filter(Boolean).length,
    (count) => announce(t('table.selectedCount', { count }))
  )
}
