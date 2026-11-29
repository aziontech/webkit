import { computed, type ComputedRef, type Ref } from 'vue'

import type { TableColumn } from '../../table/injection-key'
import type { DataTableColumnView, DataTableHeader } from '../injection-key'
import {
  columnId,
  type ColumnLike,
  frozenEdgeOf,
  isStackedField,
  metaOf,
  SELECTION_WIDTH,
  type TableColumnMeta
} from '../lib/column-meta'

const STACKED_FIELD_CLASS =
  'order-1 basis-full! min-h-8! justify-start! text-start! whitespace-normal static! before:hidden! after:hidden!'
const STACKED_CELL_CLASS = 'static! before:hidden! after:hidden!'
const STACKED_PRINCIPAL_CLASS = `${STACKED_CELL_CLASS} max-w-none!`
const NARROW_HIDDEN_CLASS = '@max-sm/table:hidden'
const NARROW_SOLE_CLASS = '@max-sm/table:max-w-none!'

export interface DataTableLayoutOptions {
  columns: () => TableColumn[]
  selectable: () => boolean
  reorderable: () => boolean
  reorderActive: () => boolean
  stacked: () => boolean
  headers: ComputedRef<DataTableHeader[]>
  resizeWidths: Ref<Record<string, number>>
  autoWidths: Readonly<Ref<Record<string, number>>>
  floorWidths: Readonly<Ref<Record<string, number>>>
}

export interface UseDataTableLayoutReturn {
  selectionFrozen: ComputedRef<boolean>
  reorderHandleFrozen: ComputedRef<boolean>
  selectionStyle: ComputedRef<Record<string, string> | undefined>
  hasPinnedColumns: ComputedRef<boolean>
  cellStyleOf: (column: ColumnLike) => Record<string, string> | undefined
  columnViews: ComputedRef<Map<string, DataTableColumnView>>
  narrowSummaryLines: ComputedRef<number>
}

const frozenOffsets = (
  o: DataTableLayoutOptions
): {
  leftFrozen: ComputedRef<TableColumn[]>
  startOf: (id: string, lead: number) => number
  endOf: (id: string) => number
} => {
  const widthOf = (c: TableColumn): number =>
    c.width ?? o.autoWidths.value[columnId(c)] ?? (c.type === 'action' ? SELECTION_WIDTH : 0)
  const leftFrozen = computed(() => o.columns().filter((c) => frozenEdgeOf(c) === 'start'))
  const rightFrozen = computed(() => o.columns().filter((c) => frozenEdgeOf(c) === 'end'))
  const sumUntil = (list: TableColumn[], id: string, start: number): number => {
    let offset = start
    for (const c of list) {
      if (columnId(c) === id) break
      offset += widthOf(c)
    }
    return offset
  }
  return {
    leftFrozen,
    startOf: (id, lead) => sumUntil(leftFrozen.value, id, lead),
    endOf: (id) => sumUntil([...rightFrozen.value].reverse(), id, 0)
  }
}

const resolvedWidthOf = (o: DataTableLayoutOptions, id: string): number | undefined => {
  const column = o.columns().find((c) => columnId(c) === id)
  return o.resizeWidths.value[id] ?? column?.width ?? o.autoWidths.value[id] ?? column?.minWidth
}

const widthStyleOf = (
  o: DataTableLayoutOptions,
  column: ColumnLike,
  style: Record<string, string>
): void => {
  const meta = metaOf(column)
  if (meta.type === 'action') return
  const width = resolvedWidthOf(o, column.id)
  const floorWidth = o.floorWidths.value[column.id]
  if (width) {
    style['flex'] = `0 0 ${width}px !important`
    style['width'] = `${width}px !important`
  } else if (floorWidth) {
    style['minWidth'] =
      (meta.grow ?? 1) > 1 ? `max(${floorWidth}px, var(--size-44))` : `${floorWidth}px`
  }
}

const NARROW_SUMMARY_MAX_LINES = 2

const narrowSummaryLinesOf = (headers: DataTableHeader[]): number => {
  const metas = headers.map((header) => metaOf(header.column))
  if (!metas.some((meta) => meta.principal)) return 0
  const hidden = metas.filter((meta) => meta.narrow === false && meta.type !== 'action').length
  return Math.min(hidden, NARROW_SUMMARY_MAX_LINES)
}

const narrowSoleColumnOf = (headers: DataTableHeader[]): string | null => {
  const index = headers.findIndex((header) => metaOf(header.column).principal)
  if (index < 0) return null
  const rest = headers.slice(index + 1).map((header) => metaOf(header.column))
  const hidesTheRest =
    rest.some((meta) => meta.narrow === false) &&
    rest.every((meta) => meta.narrow === false || meta.type === 'action')
  return hidesTheRest ? headers[index]!.column.id : null
}

const stackedClassOf = (stackedField: boolean, meta: TableColumnMeta): string => {
  const base = stackedField
    ? STACKED_FIELD_CLASS
    : meta.principal
      ? STACKED_PRINCIPAL_CLASS
      : STACKED_CELL_CLASS
  return meta.narrow === false ? `${base} ${NARROW_HIDDEN_CLASS}` : base
}

export function useDataTableLayout(o: DataTableLayoutOptions): UseDataTableLayoutReturn {
  const { leftFrozen, startOf, endOf } = frozenOffsets(o)
  const selectionFrozen = computed(() => o.selectable() && leftFrozen.value.length > 0)
  const reorderHandleFrozen = computed(() => o.reorderActive() && leftFrozen.value.length > 0)
  const lead = (): number =>
    (selectionFrozen.value ? SELECTION_WIDTH : 0) +
    (o.reorderable() && leftFrozen.value.length > 0 ? SELECTION_WIDTH : 0)
  const cellStyleOf = (column: ColumnLike): Record<string, string> | undefined => {
    if (o.stacked()) return undefined
    const style: Record<string, string> = {}
    const meta = metaOf(column)
    widthStyleOf(o, column, style)
    if (meta.frozen === 'start') style['insetInlineStart'] = `${startOf(column.id, lead())}px`
    else if (meta.frozen === 'end') style['insetInlineEnd'] = `${endOf(column.id)}px`
    return Object.keys(style).length > 0 ? style : undefined
  }
  const narrowSole = computed(() => narrowSoleColumnOf(o.headers.value))
  const viewOf = (column: ColumnLike): DataTableColumnView => {
    const meta = metaOf(column)
    const stacked = o.stacked()
    const stackedField = stacked && isStackedField(column)
    return {
      type: meta.type ?? 'default',
      grow: meta.grow ?? 1,
      align: meta.align ?? 'start',
      frozen: meta.frozen,
      style: cellStyleOf(column),
      cellClass: stacked
        ? stackedClassOf(stackedField, meta)
        : meta.narrow === false
          ? NARROW_HIDDEN_CLASS
          : narrowSole.value === column.id
            ? NARROW_SOLE_CLASS
            : undefined,
      stackedField,
      principal: Boolean(meta.principal)
    }
  }
  return {
    selectionFrozen,
    reorderHandleFrozen,
    selectionStyle: computed(() =>
      reorderHandleFrozen.value && selectionFrozen.value && !o.stacked()
        ? { insetInlineStart: `${SELECTION_WIDTH}px` }
        : undefined
    ),
    hasPinnedColumns: computed(
      () =>
        selectionFrozen.value || o.columns().some((c) => c.frozen === 'start' || c.frozen === 'end')
    ),
    cellStyleOf,
    columnViews: computed(
      () => new Map(o.headers.value.map((header) => [header.column.id, viewOf(header.column)]))
    ),
    narrowSummaryLines: computed(() => narrowSummaryLinesOf(o.headers.value))
  }
}
