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
  stackedLabelOf
} from '../lib/column-meta'
import {
  gridClassOf,
  gridVariablesOf,
  narrowSoleColumnOf,
  narrowSummaryLinesOf,
  stackedClassOf,
  stackedRowClassOf
} from '../lib/column-view-classes'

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
  keepsWidths: Readonly<Ref<boolean>>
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
  stackedRowClass: ComputedRef<string | undefined>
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

const principalGrowsAlone = (o: DataTableLayoutOptions): boolean => {
  if (Object.keys(o.resizeWidths.value).length > 0) return false
  const shown = o.headers.value.filter(({ column }) => metaOf(column).type !== 'action')
  const flexible = shown.filter(
    ({ column }) => fixedWidthOf(o, column.id) == null && measuredWidthOf(o, column.id) == null
  )
  return (
    flexible.length === 1 &&
    flexible.every(({ column }) => metaOf(column).principal) &&
    shown.some(isMeasured(o))
  )
}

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
  const kept = o.keepsWidths.value && o.resizeWidths.value[column.id] != null
  const shrink = o.resizingColumnId.value == null && !kept ? 1 : 0
  style['flex'] = `${grow} ${shrink} ${fixed}px !important`
  style['minWidth'] =
    `${kept ? fixed : shareFloorOf(fixed, declaredMinOf(o, column.id), floorWidth)}px`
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
  style['minWidth'] =
    `${o.keepsWidths.value ? share : shareFloorOf(share, declaredMinOf(o, column.id), floorWidth)}px`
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
  const settled = anyColumnGrows(o) && !principalGrowsAlone(o)
  const grow = settled ? 0 : spareWeightOf(o, column, meta.grow ?? 1, isMeasured(o))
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
  if (metaOf(column).principal && principalGrowsAlone(o)) {
    const weight = (metaOf(column).grow ?? 1) * SPARE_WIDTH_SHARE * SPARE_WIDTH_SHARE
    style['flex'] = `${weight} 0 5rem !important`
  }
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

const sameEntries = (a: object | undefined, b: object | undefined): boolean => {
  const before = Object.entries(a ?? {})
  const after = new Map(Object.entries(b ?? {}))
  return before.length === after.size && before.every(([key, value]) => after.get(key) === value)
}

const sameView = (a: DataTableColumnView, b: DataTableColumnView | undefined): boolean =>
  b !== undefined &&
  sameEntries({ ...a, style: undefined }, { ...b, style: undefined }) &&
  sameEntries(a.style, b.style)

const sameViews = (
  a: Map<string, DataTableColumnView>,
  b: Map<string, DataTableColumnView>
): boolean => {
  const order = [...b.keys()]
  return (
    a.size === b.size &&
    [...a].every(([id, view], i) => id === order[i] && sameView(view, b.get(id)))
  )
}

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
        ? `${grid ? `${grid} ` : ''}${stackedClassOf(stackedField, o.headers.value, meta, style)}`
        : grid,
      stackedField,
      stackedLabel: meta.stackedLabel ?? 'leading',
      principal: Boolean(meta.principal),
      divided: Boolean(meta.divided),
      field: column.columnDef.accessorKey,
      label: stackable ? stackedLabelOf(column) : undefined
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
    columnViews: computed<Map<string, DataTableColumnView>>((previous) => {
      const views = new Map(
        o.headers.value.map((header) => [header.column.id, viewOf(header.column)])
      )
      return previous && sameViews(previous, views) ? previous : views
    }),
    narrowSummaryLines: computed(() => narrowSummaryLinesOf(o.headers.value)),
    stackedRowClass: computed(() =>
      o.stackable() ? stackedRowClassOf(o.headers.value) : undefined
    )
  }
}
