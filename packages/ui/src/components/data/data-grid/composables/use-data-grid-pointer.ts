import type { Ref } from 'vue'

import { useElementListener } from '../../../../composables/use-element-listener'
import { cellOf } from '../lib/grid-values'
import type { UseDataGridCellsReturn } from './use-data-grid-cells'
import type { UseDataGridCursorReturn } from './use-data-grid-cursor'
import type { UseDataGridEditReturn } from './use-data-grid-edit'

export interface UseDataGridPointerReturn {
  onCellPointerdown: (event: PointerEvent, row: number, col: number) => void
}

export function useDataGridPointer(
  gridEl: Ref<HTMLElement | null>,
  cells: UseDataGridCellsReturn,
  cursor: UseDataGridCursorReturn,
  edit: UseDataGridEditReturn
): UseDataGridPointerReturn {
  let touch = false
  let tappedAgain = false

  const openAt = (event: MouseEvent): void => {
    const cell = cellOf(event.target)
    if (!cell || cell.col < cells.offset.value || edit.isEditing(cell.row, cell.col)) return
    edit.startEdit(event, cell.row, cell.col)
  }

  useElementListener(gridEl, 'click', (event: MouseEvent) => {
    if (tappedAgain) openAt(event)
    tappedAgain = false
  })
  useElementListener(gridEl, 'dblclick', (event: MouseEvent) => {
    if (!touch) openAt(event)
  })

  return {
    onCellPointerdown: (event, row, col) => {
      touch = event.pointerType !== 'mouse'
      tappedAgain = false
      if (edit.isEditing(row, col)) return
      const held = cursor.isActive(row, col) && event.currentTarget === document.activeElement
      tappedAgain = touch && held && !event.shiftKey
      cursor.move(row, col, event.shiftKey)
    }
  }
}
