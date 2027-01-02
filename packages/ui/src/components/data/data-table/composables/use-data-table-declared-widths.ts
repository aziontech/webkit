import { watch } from 'vue'

import type { TableColumn } from '../../table/injection-key'
import { columnId } from '../lib/column-meta'

export const watchDeclaredWidths = (
  columns: () => TableColumn[],
  onChange: (id: string, width: number | undefined) => void
): void => {
  const known = new Map<string, number | undefined>()
  watch(
    () => columns().map((column): [string, number | undefined] => [columnId(column), column.width]),
    (widths) => {
      for (const [id, width] of widths) {
        const changed = known.has(id) && known.get(id) !== width
        known.set(id, width)
        if (changed) onChange(id, width)
      }
    },
    { immediate: true }
  )
}
