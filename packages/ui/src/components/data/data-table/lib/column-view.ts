import type { DataTableColumnView, DataTableHeader } from '../injection-key'
import { type ColumnLike, isStackedField, metaOf, stackedLabelOf } from './column-meta'
import { gridClassOf, stackedClassOf } from './column-view-classes'

export const columnViewOf = (
  column: ColumnLike,
  style: Record<string, string> | undefined,
  sole: boolean,
  stackable: boolean,
  headers: DataTableHeader[]
): DataTableColumnView => {
  const meta = metaOf(column)
  const stackedField = stackable && isStackedField(column)
  const grid = gridClassOf(meta, sole)
  return {
    type: meta.type ?? 'default',
    grow: meta.grow ?? 1,
    align: meta.align ?? 'start',
    frozen: meta.frozen,
    style,
    cellClass: stackable
      ? `${grid ? `${grid} ` : ''}${stackedClassOf(stackedField, headers, meta, style)}`
      : grid,
    stackedField,
    stackedLabel: meta.stackedLabel ?? 'leading',
    principal: Boolean(meta.principal),
    divided: Boolean(meta.divided),
    field: column.columnDef.accessorKey,
    label: stackable ? stackedLabelOf(column) : undefined
  }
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

export const sameColumnViews = (
  a: Map<string, DataTableColumnView>,
  b: Map<string, DataTableColumnView>
): boolean => {
  const order = [...b.keys()]
  return (
    a.size === b.size &&
    [...a].every(([id, view], i) => id === order[i] && sameView(view, b.get(id)))
  )
}
