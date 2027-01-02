import { onScopeDispose, readonly, type Ref, ref } from 'vue'

import { eventDirection, logicalArrowKey } from '../../../../composables/use-direction'
import type { DataGridColumn } from '../types'
import type { UseDataGridCellsReturn } from './use-data-grid-cells'

export const MAX_WIDTH = 960
const RESIZE_STEP = 16

export interface UseDataGridResizeReturn {
  resizing: Readonly<Ref<string | null>>
  startResize: (event: PointerEvent, column: DataGridColumn) => void
  resizeKey: (event: KeyboardEvent, column: DataGridColumn) => boolean
  resizeBy: (column: DataGridColumn, delta: number) => void
  canResizeBy: (column: DataGridColumn, delta: number) => boolean
}

const clampWidth = (column: DataGridColumn, width: number): number =>
  Math.min(MAX_WIDTH, Math.max(column.minWidth ?? 64, width))

export function useDataGridResize(cells: UseDataGridCellsReturn): UseDataGridResizeReturn {
  const resizing = ref<string | null>(null)
  let stopResize: (() => void) | null = null

  const startResize = (event: PointerEvent, column: DataGridColumn): void => {
    event.preventDefault()
    event.stopPropagation()
    stopResize?.()
    const { pointerId } = event
    const startX = event.clientX
    const startWidth = cells.widthOf(column)
    const sign = eventDirection(event) === 'rtl' ? -1 : 1
    resizing.value = column.id
    const onMove = (next: PointerEvent): void => {
      if (next.pointerId !== pointerId) return
      cells.setWidth(column, clampWidth(column, startWidth + sign * (next.clientX - startX)))
    }
    const onUp = (next: PointerEvent): void => {
      if (next.pointerId === pointerId) stop()
    }
    const stop = (): void => {
      globalThis.removeEventListener('pointermove', onMove)
      globalThis.removeEventListener('pointerup', onUp)
      globalThis.removeEventListener('pointercancel', onUp)
      resizing.value = null
      if (stopResize === stop) stopResize = null
    }
    stopResize = stop
    globalThis.addEventListener('pointermove', onMove)
    globalThis.addEventListener('pointerup', onUp)
    globalThis.addEventListener('pointercancel', onUp)
  }

  const steppedWidth = (column: DataGridColumn, delta: number): number =>
    clampWidth(column, cells.widthOf(column) + delta)

  const resizeBy = (column: DataGridColumn, delta: number): void =>
    cells.setWidth(column, steppedWidth(column, delta))

  const resizeKey = (event: KeyboardEvent, column: DataGridColumn): boolean => {
    const key = logicalArrowKey(event.key, eventDirection(event))
    if (key !== 'ArrowLeft' && key !== 'ArrowRight') return false
    event.preventDefault()
    resizeBy(column, key === 'ArrowRight' ? RESIZE_STEP : -RESIZE_STEP)
    return true
  }

  onScopeDispose(() => stopResize?.())

  return {
    resizing: readonly(resizing),
    startResize,
    resizeKey,
    resizeBy,
    canResizeBy: (column, delta) => steppedWidth(column, delta) !== cells.widthOf(column)
  }
}
