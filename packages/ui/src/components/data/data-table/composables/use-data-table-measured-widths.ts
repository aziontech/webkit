import { useDebounceFn } from '@vueuse/core'
import {
  computed,
  type ComputedRef,
  nextTick,
  onMounted,
  onScopeDispose,
  type Ref,
  ref,
  watch
} from 'vue'

import type { TableColumn } from '../../table/injection-key'
import type { DataTableHeader } from '../injection-key'
import { columnId, contentFloorOf } from '../lib/column-meta'
import { contentWidths } from '../lib/measure-columns'

export interface DataTableMeasureOptions {
  root: Ref<HTMLElement | null>
  columns: () => TableColumn[]
  headers: ComputedRef<DataTableHeader[]>
  leadingCells: () => number
  skip: () => boolean
  headOnly: () => boolean
  skipLabels: () => boolean
  showingRows: () => boolean
  refit: () => unknown[]
}

export interface UseDataTableMeasuredWidthsReturn {
  autoWidths: ComputedRef<Record<string, number>>
  floorWidths: ComputedRef<Record<string, number>>
}

const sameWidths = (a: Record<string, number>, b: Record<string, number>): boolean =>
  [...new Set([...Object.keys(a), ...Object.keys(b)])].every((id) => a[id] === b[id])

interface MeasuredColumns {
  ids: string[]
  cells: HTMLElement[]
  floors: (number | undefined)[]
}

interface MeasuredWidths {
  auto?: Record<string, number>
  labels?: Record<string, number>
  settled?: Record<string, number>
}

const pickColumns = (
  o: DataTableMeasureOptions,
  wanted: boolean,
  keep: (column: TableColumn, floor: number | undefined) => boolean
): MeasuredColumns => {
  const picked: MeasuredColumns = { ids: [], cells: [], floors: [] }
  const root = o.root.value
  if (!root || !wanted) return picked
  const headCells = root.querySelectorAll<HTMLElement>('th')
  o.headers.value.forEach(({ column: { id } }, index) => {
    const column = o.columns().find((c) => columnId(c) === id)
    const cell = headCells[index + o.leadingCells()]
    if (!column || !cell) return
    const floor = contentFloorOf(column)
    if (!keep(column, floor)) return
    picked.ids.push(id)
    picked.cells.push(cell)
    picked.floors.push(floor)
  })
  return picked
}

const widthsById = ({ ids, floors }: MeasuredColumns, widths: number[]): Record<string, number> =>
  Object.fromEntries(ids.map((id, i) => [id, Math.max(floors[i] ?? 0, widths[i] ?? 0)]))

const measureWidths = (o: DataTableMeasureOptions, withAuto: boolean): MeasuredWidths => {
  const measured: MeasuredWidths = {}
  if (!o.root.value) return measured
  const fitted = withAuto && !o.skip()
  const labelled = !o.skipLabels()
  const auto = pickColumns(o, fitted, (column, floor) => floor != null && column.width == null)
  const labels = pickColumns(o, labelled, (column) => column.type !== 'action')
  const flexible = pickColumns(
    o,
    labelled,
    (column, floor) => column.type !== 'action' && column.width == null && floor == null
  )
  const [autoWidths = [], labelWidths = []] = contentWidths(
    [
      { cells: auto.cells, headOnly: o.headOnly() },
      { cells: labels.cells, headOnly: true }
    ],
    () => {
      const widths = flexible.cells.map((cell) => Math.round(cell.getBoundingClientRect().width))
      if (labelled) measured.settled = widthsById(flexible, widths)
    }
  )
  if (fitted) measured.auto = widthsById(auto, autoWidths)
  if (labelled) measured.labels = widthsById({ ...labels, floors: [] }, labelWidths)
  return measured
}

const floorOf = (
  labels: Record<string, number>,
  settled: Record<string, number>,
  showingRows: boolean
): Record<string, number> => {
  if (showingRows) return labels
  const floors = { ...labels }
  for (const [id, width] of Object.entries(settled)) floors[id] = Math.max(floors[id] ?? 0, width)
  return floors
}

const watchAutoFit = (o: DataTableMeasureOptions, measure: () => void): void => {
  const schedule = useDebounceFn(measure, 32)
  const onFonts = (): void => void schedule()
  onMounted(() => {
    void nextTick(measure)
    globalThis.document.fonts?.addEventListener('loadingdone', onFonts)
  })
  onScopeDispose(() => globalThis.document?.fonts?.removeEventListener('loadingdone', onFonts))
  watch(o.refit, () => void schedule())
}

const columnFloors = (
  o: DataTableMeasureOptions
): {
  floorWidths: ComputedRef<Record<string, number>>
  settle: (widths: MeasuredWidths) => void
} => {
  const floorWidths = ref<Record<string, number>>({})
  let labels: Record<string, number> = {}
  let settled: Record<string, number> = {}
  let settledApplied = false
  const apply = (next: Record<string, number>): void => {
    if (!sameWidths(next, floorWidths.value)) floorWidths.value = next
  }
  const settle = (widths: MeasuredWidths): void => {
    labels = widths.labels ?? labels
    if (!o.showingRows()) {
      settledApplied = Object.keys(settled).length > 0
      apply(floorOf(labels, settled, false))
      return
    }
    if (settledApplied) {
      settledApplied = false
      apply(labels)
      void nextTick(() => settle(measureWidths(o, false)))
      return
    }
    settled = widths.settled ?? settled
    apply(labels)
  }
  return { floorWidths: computed(() => floorWidths.value), settle }
}

export function useDataTableMeasuredWidths(
  o: DataTableMeasureOptions
): UseDataTableMeasuredWidthsReturn {
  const autoWidths = ref<Record<string, number>>({})
  const floors = columnFloors(o)
  watchAutoFit(o, () => {
    const widths = measureWidths(o, true)
    if (widths.auto && !sameWidths(widths.auto, autoWidths.value)) autoWidths.value = widths.auto
    floors.settle(widths)
  })
  return { autoWidths: computed(() => autoWidths.value), floorWidths: floors.floorWidths }
}
