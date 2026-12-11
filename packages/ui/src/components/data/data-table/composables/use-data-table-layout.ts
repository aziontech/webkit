import { computed, type ComputedRef, type Ref } from 'vue'

import type { TableColumn } from '../../table/injection-key'
import type { DataTableColumnView, DataTableHeader } from '../injection-key'
import {
  columnId,
  type ColumnLike,
  contentFloorOf,
  frozenEdgeOf,
  isStackedField,
  metaOf,
  SELECTION_WIDTH,
  shareFloorOf,
  type TableColumnMeta
} from '../lib/column-meta'
import { STACKED_CELL_CLASS } from '../lib/data-table-classes'

const STACKED_FIELD_CLASS =
  '@max-lg/table:order-1 @max-lg/table:basis-full! @max-lg/table:min-h-8! @max-lg/table:justify-start! ' +
  '@max-lg/table:text-start! @max-lg/table:whitespace-normal @max-lg/table:static! ' +
  '@max-lg/table:before:hidden! @max-lg/table:after:hidden!'
const STACKED_PRINCIPAL_CLASS = `${STACKED_CELL_CLASS} @max-lg/table:max-w-none!`
const GRID_CLASSES = {
  '--data-table-cell-flex': '@lg/table:flex-(--data-table-cell-flex)!',
  '--data-table-cell-width': '@lg/table:w-(--data-table-cell-width)!',
  '--data-table-cell-min-width': '@lg/table:min-w-(--data-table-cell-min-width)!',
  '--data-table-cell-contain': '@lg/table:[contain:var(--data-table-cell-contain)]'
} as const
const GRID_VARIABLES = [
  ['flex', '--data-table-cell-flex'],
  ['width', '--data-table-cell-width'],
  ['minWidth', '--data-table-cell-min-width'],
  ['contain', '--data-table-cell-contain']
] as const
const NARROW_HIDDEN_CLASS = '@max-sm/table:hidden'
const NARROW_SOLE_CLASS = '@max-sm/table:max-w-none!'

export interface DataTableLayoutOptions {
  columns: () => TableColumn[]
  selectable: () => boolean
  reorderable: () => boolean
  reorderActive: () => boolean
  stackable: () => boolean
  headers: ComputedRef<DataTableHeader[]>
  resizeWidths: Ref<Record<string, number>>
  shareWidths: Readonly<Ref<Record<string, number>>>
  resizingColumnId: Readonly<Ref<string | null>>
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

const fixedWidthOf = (o: DataTableLayoutOptions, id: string): number | undefined => {
  const column = o.columns().find((c) => columnId(c) === id)
  return o.resizeWidths.value[id] ?? column?.width
}

const measuredWidthOf = (o: DataTableLayoutOptions, id: string): number | undefined => {
  const column = o.columns().find((c) => columnId(c) === id)
  return o.autoWidths.value[id] ?? (column ? contentFloorOf(column) : undefined)
}

const visibleColumns = (o: DataTableLayoutOptions): TableColumn[] => {
  const shown = new Set(o.headers.value.map((header) => header.column.id))
  return o.columns().filter((c) => shown.has(columnId(c)))
}

const anyColumnGrows = (o: DataTableLayoutOptions): boolean =>
  visibleColumns(o).some(
    (c) =>
      c.type !== 'action' &&
      fixedWidthOf(o, columnId(c)) == null &&
      measuredWidthOf(o, columnId(c)) == null
  ) || Object.keys(o.resizeWidths.value).length > 0

const everyWidthChosen = (o: DataTableLayoutOptions): boolean => {
  if (o.resizingColumnId.value != null) return false
  const columns = visibleColumns(o).filter((c) => c.type !== 'action' && !c.frozen)
  return (
    columns.length > 0 &&
    columns.every(
      (c) => fixedWidthOf(o, columnId(c)) != null && o.shareWidths.value[columnId(c)] == null
    )
  )
}

const declaredWidthFor = (o: DataTableLayoutOptions, column: ColumnLike): number | undefined => {
  const declared = o.columns().find((c) => columnId(c) === column.id)?.width
  if (declared == null) return undefined
  const floorWidth = o.floorWidths.value[column.id] ?? 0
  return metaOf(column).frozen ? declared : Math.max(declared, floorWidth)
}

const sharesRow = (header: DataTableHeader): boolean => {
  const meta = metaOf(header.column)
  return meta.type !== 'action' && !meta.frozen
}

const isMeasured =
  (o: DataTableLayoutOptions) =>
  (header: DataTableHeader): boolean =>
    sharesRow(header) &&
    fixedWidthOf(o, header.column.id) == null &&
    measuredWidthOf(o, header.column.id) != null

const isShared =
  (o: DataTableLayoutOptions) =>
  (header: DataTableHeader): boolean =>
    o.shareWidths.value[header.column.id] != null

const SPARE_WIDTH_SHARE = 1000

const spareWeightOf = (
  o: DataTableLayoutOptions,
  column: ColumnLike,
  weight: number,
  growing: (header: DataTableHeader) => boolean
): number => {
  const pool = o.headers.value.filter(growing).map((header) => metaOf(header.column))
  const mixed = pool.some((meta) => meta.fitsContent) && pool.some((meta) => !meta.fitsContent)
  if (!mixed) return weight
  return metaOf(column).fitsContent ? 1 : weight * SPARE_WIDTH_SHARE
}

const declaredMinOf = (o: DataTableLayoutOptions, id: string): number =>
  o.columns().find((c) => columnId(c) === id)?.minWidth ?? 0

const pinnedStyleOf = (
  o: DataTableLayoutOptions,
  column: ColumnLike,
  fixed: number,
  style: Record<string, string>
): void => {
  if (metaOf(column).frozen) {
    style['flex'] = `0 0 ${fixed}px !important`
    style['width'] = `${fixed}px !important`
    style['minWidth'] = `${fixed}px`
    return
  }
  const floorWidth = o.floorWidths.value[column.id] ?? 0
  const grow = everyWidthChosen(o) ? spareWeightOf(o, column, fixed, sharesRow) : 0
  style['contain'] = 'inline-size'
  const shrink = o.resizingColumnId.value == null ? 1 : 0
  style['flex'] = `${grow} ${shrink} ${fixed}px !important`
  style['minWidth'] = `${shareFloorOf(fixed, declaredMinOf(o, column.id), floorWidth)}px`
}

const shareStyleOf = (
  o: DataTableLayoutOptions,
  column: ColumnLike,
  share: number,
  style: Record<string, string>
): void => {
  const floorWidth = o.floorWidths.value[column.id] ?? 0
  const grow = spareWeightOf(o, column, metaOf(column).grow ?? 1, isShared(o))
  style['contain'] = 'inline-size'
  style['flex'] = `${grow} 1 ${share}px !important`
  style['minWidth'] = `${shareFloorOf(share, declaredMinOf(o, column.id), floorWidth)}px`
}

const measuredStyleOf = (
  o: DataTableLayoutOptions,
  column: ColumnLike,
  measured: number,
  style: Record<string, string>
): void => {
  const meta = metaOf(column)
  if (meta.frozen) {
    style['flex'] = `0 0 ${measured}px !important`
    style['width'] = `${measured}px !important`
    return
  }
  const floorWidth = o.floorWidths.value[column.id] ?? 0
  const grow = anyColumnGrows(o) ? 0 : spareWeightOf(o, column, meta.grow ?? 1, isMeasured(o))
  style['contain'] = 'inline-size'
  style['flex'] = `${grow} 1 ${measured}px !important`
  style['minWidth'] = `${Math.min(measured, Math.max(declaredMinOf(o, column.id), floorWidth))}px`
}

const floorStyleOf = (
  o: DataTableLayoutOptions,
  column: ColumnLike,
  style: Record<string, string>
): void => {
  const floorWidth = o.floorWidths.value[column.id]
  style['contain'] = 'inline-size'
  if (!floorWidth) return
  style['minWidth'] =
    (metaOf(column).grow ?? 1) > 1 ? `max(${floorWidth}px, var(--size-44))` : `${floorWidth}px`
}

const widthStyleOf = (
  o: DataTableLayoutOptions,
  column: ColumnLike,
  style: Record<string, string>
): void => {
  if (metaOf(column).type === 'action') return
  const pinned = o.resizeWidths.value[column.id]
  if (pinned) return pinnedStyleOf(o, column, pinned, style)
  const share = o.shareWidths.value[column.id]
  if (share) return shareStyleOf(o, column, share, style)
  const declared = declaredWidthFor(o, column)
  if (declared) return pinnedStyleOf(o, column, declared, style)
  const measured = measuredWidthOf(o, column.id)
  if (measured) return measuredStyleOf(o, column, measured, style)
  floorStyleOf(o, column, style)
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

const stackedClassOf = (
  stackedField: boolean,
  meta: TableColumnMeta,
  style: Record<string, string> | undefined
): string => {
  const base = stackedField
    ? STACKED_FIELD_CLASS
    : meta.principal
      ? STACKED_PRINCIPAL_CLASS
      : STACKED_CELL_CLASS
  const grid = Object.entries(GRID_CLASSES)
    .filter(([variable]) => style?.[variable] != null)
    .map(([, utility]) => ` ${utility}`)
    .join('')
  return `${base}${grid}`
}

const gridVariablesOf = (style: Record<string, string>): void => {
  for (const [property, variable] of GRID_VARIABLES) {
    const value = style[property]
    if (value == null) continue
    style[variable] = value.replace(/\s*!important$/, '')
    delete style[property]
  }
}

const gridClassOf = (meta: TableColumnMeta, sole: boolean): string | undefined =>
  meta.narrow === false ? NARROW_HIDDEN_CLASS : sole ? NARROW_SOLE_CLASS : undefined

export function useDataTableLayout(o: DataTableLayoutOptions): UseDataTableLayoutReturn {
  const { leftFrozen, startOf, endOf } = frozenOffsets(o)
  const selectionFrozen = computed(() => o.selectable() && leftFrozen.value.length > 0)
  const reorderHandleFrozen = computed(() => o.reorderActive() && leftFrozen.value.length > 0)
  const lead = (): number =>
    (selectionFrozen.value ? SELECTION_WIDTH : 0) +
    (o.reorderable() && leftFrozen.value.length > 0 ? SELECTION_WIDTH : 0)
  const cellStyleOf = (column: ColumnLike): Record<string, string> | undefined => {
    const style: Record<string, string> = {}
    const meta = metaOf(column)
    widthStyleOf(o, column, style)
    if (o.stackable()) gridVariablesOf(style)
    if (meta.frozen === 'start') style['insetInlineStart'] = `${startOf(column.id, lead())}px`
    else if (meta.frozen === 'end') style['insetInlineEnd'] = `${endOf(column.id)}px`
    return Object.keys(style).length > 0 ? style : undefined
  }
  const narrowSole = computed(() => narrowSoleColumnOf(o.headers.value))
  const viewOf = (column: ColumnLike): DataTableColumnView => {
    const meta = metaOf(column)
    const stackable = o.stackable()
    const stackedField = stackable && isStackedField(column)
    const style = cellStyleOf(column)
    const grid = gridClassOf(meta, narrowSole.value === column.id)
    return {
      type: meta.type ?? 'default',
      grow: meta.grow ?? 1,
      align: meta.align ?? 'start',
      frozen: meta.frozen,
      style,
      cellClass: stackable
        ? [grid, stackedClassOf(stackedField, meta, style)].filter(Boolean).join(' ')
        : grid,
      stackedField,
      principal: Boolean(meta.principal),
      divided: Boolean(meta.divided)
    }
  }
  return {
    selectionFrozen,
    reorderHandleFrozen,
    selectionStyle: computed(() =>
      reorderHandleFrozen.value && selectionFrozen.value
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
