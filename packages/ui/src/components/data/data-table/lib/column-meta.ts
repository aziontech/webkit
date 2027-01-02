import type { FilterFn } from '@tanstack/vue-table'

import type { TableColumn, TableFilterOperator, TableFilterValue } from '../../table/injection-key'
import type { DataTableColumnDef, DataTableFeatures, DataTableRecord } from '../injection-key'
import { matchesApplied } from './applied-filter'

export type TableColumnMeta = Pick<
  TableColumn,
  | 'grow'
  | 'frozen'
  | 'align'
  | 'type'
  | 'resizable'
  | 'movable'
  | 'divided'
  | 'label'
  | 'principal'
  | 'narrow'
  | 'stackedLabel'
> & { fitsContent?: boolean }

export type ColumnLike = {
  id: string
  columnDef: { meta?: unknown; header?: unknown; accessorKey?: unknown }
}

export const SELECTION_WIDTH = 40

export const shareFloorOf = (share: number, declaredMin: number, floor: number): number =>
  Math.min(share, Math.max(declaredMin, floor))

export const columnId = (c: TableColumn): string => c.id ?? c.accessorKey ?? c.header ?? ''

export const frozenEdgeOf = (c: TableColumn): 'start' | 'end' | undefined =>
  c.frozen ?? (c.type === 'action' ? 'end' : undefined)

export const principalIndexOf = (columns: TableColumn[]): number => {
  const flagged = columns.findIndex((col) => col.principal)
  if (flagged !== -1) return flagged
  return columns.findIndex((col) => col.type !== 'action')
}

export const contentFloorOf = (c: TableColumn): number | undefined =>
  c.minWidth ?? (c.align === 'end' && c.type !== 'action' && !c.principal ? 0 : undefined)

const fitsContentOf = (c: TableColumn, principal: boolean): boolean =>
  !principal &&
  c.type !== 'action' &&
  contentFloorOf(c) != null &&
  c.width == null &&
  c.grow == null

const principalGrowOf = (
  columns: TableColumn[],
  principal: number
): NonNullable<TableColumn['grow']> => {
  const largest = Math.max(
    1,
    ...columns
      .filter((col, index) => index !== principal && col.type !== 'action')
      .map((col) => col.grow ?? 1)
  )
  return largest >= 2 ? 3 : 2
}

const appliedFilterFn: FilterFn<DataTableFeatures, DataTableRecord> = (row, id, filterValue) => {
  const { operator, value } = filterValue as {
    operator: TableFilterOperator
    value: TableFilterValue
  }
  return matchesApplied(row.getValue(id), operator, value)
}

export const toColumnDefs = (columns: TableColumn[], sortable: boolean): DataTableColumnDef[] => {
  const principal = principalIndexOf(columns)
  const principalGrow = principalGrowOf(columns, principal)
  return columns.map((col, index) => ({
    id: columnId(col),
    accessorKey: col.accessorKey,
    header: col.header,
    enableSorting: col.sortable ?? sortable,
    enableHiding: col.hideable ?? col.type !== 'action',
    filterFn: appliedFilterFn,
    size: col.width,
    meta: {
      grow: col.grow ?? (index === principal ? principalGrow : 1),
      frozen: col.frozen,
      align: col.align,
      type: col.type,
      resizable: col.resizable,
      movable: col.movable,
      divided: col.divided,
      label: col.label,
      narrow: col.narrow,
      stackedLabel: col.stackedLabel,
      principal: index === principal,
      fitsContent: fitsContentOf(col, index === principal)
    } satisfies TableColumnMeta
  }))
}

export const metaOf = (column: Pick<ColumnLike, 'columnDef'>): TableColumnMeta => {
  const meta = (column.columnDef.meta as TableColumnMeta | undefined) ?? {}
  return meta.type === 'action' && !meta.frozen ? { ...meta, frozen: 'end' } : meta
}

export const sortDirectionOf = (column: {
  getIsSorted: () => 'asc' | 'desc' | false
}): 'none' | 'ascending' | 'descending' => {
  const sorted = column.getIsSorted()
  if (sorted === 'asc') return 'ascending'
  if (sorted === 'desc') return 'descending'
  return 'none'
}

export const isStackedField = (column: Pick<ColumnLike, 'columnDef'>): boolean => {
  const meta = metaOf(column)
  return !meta.principal && (meta.type ?? 'default') === 'default'
}

export const stackedLabelOf = (column: ColumnLike): string => {
  const header = column.columnDef.header
  return metaOf(column).label ?? (typeof header === 'string' ? header : column.id)
}

export const isMovableColumn = (column: ColumnLike): boolean => {
  const meta = metaOf(column)
  return meta.movable === true && !meta.frozen && meta.type !== 'action'
}

export const isResizableColumn = (column: ColumnLike): boolean => {
  const meta = metaOf(column)
  return meta.resizable !== false && !meta.frozen && meta.type !== 'action'
}
