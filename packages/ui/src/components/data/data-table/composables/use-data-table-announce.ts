import type { SortingState } from '@tanstack/vue-table'
import { watch } from 'vue'

import { useAnnouncer } from '../../../../composables/use-announcer'
import { useTranslate } from '../../../../composables/use-translate'
import * as en from '../../../../locales/en'
import type { DataTableCell } from './use-data-table-state'

const directionOf = (sorting: SortingState): 'ascending' | 'descending' | null => {
  const [first] = sorting
  if (!first) return null
  return first.desc ? 'descending' : 'ascending'
}

export function useDataTableAnnounce(sorting: DataTableCell<SortingState>): void {
  const { announce } = useAnnouncer()
  const { t } = useTranslate({ tableSortButton: en.tableSortButton })

  watch(
    () => {
      const [first] = sorting.value.value
      return first ? `${first.id}:${first.desc ? 'desc' : 'asc'}` : ''
    },
    () => {
      const direction = directionOf(sorting.value.value)
      if (direction) announce(t(`tableSortButton.${direction}`))
    }
  )
}
