import { computed, type ComputedRef } from 'vue'

import { columnIdOf } from '../lib/config'
import type { CollectionColumnPreference, CollectionPreferencesValue } from '../lib/preferences'
import type { CollectionState, CollectionView } from '../lib/state'
import type { CollectionColumn, CollectionTableProps } from '../lib/types'
import type { UseCollectionFiltersReturn } from './use-collection-filters'
import type { UseCollectionPreferencesReturn } from './use-collection-preferences'
import type { UseCollectionSelectionReturn } from './use-collection-selection'

function orderColumns<C extends CollectionColumn>(
  columns: C[],
  preferred: CollectionColumnPreference[]
): C[] {
  const order = preferred.map((c) => c.id)
  const byId = new Map(columns.map((column) => [columnIdOf(column), column]))
  const listed = order.map((id) => byId.get(id)).filter((c): c is C => c !== undefined)
  const rest = columns.filter((column) => !order.includes(columnIdOf(column)))
  return [...listed, ...rest]
}

function reorderPreferences(
  saved: CollectionColumnPreference[],
  order: string[]
): CollectionColumnPreference[] {
  const byId = new Map(saved.map((column) => [column.id, column]))
  const listed = order
    .map((id) => byId.get(id))
    .filter((column): column is CollectionColumnPreference => column !== undefined)
  return [...listed, ...saved.filter((column) => !order.includes(column.id))]
}

function withWidths<C extends CollectionColumn>(columns: C[], widths: Record<string, number>): C[] {
  return columns.map((column) => {
    const width = widths[columnIdOf(column)]
    const usable =
      typeof width === 'number' &&
      Number.isFinite(width) &&
      width > 0 &&
      width >= (column.minWidth ?? 0)
    return usable ? { ...column, width } : column
  })
}

function withSettings<C extends CollectionColumn>(
  columns: C[],
  settings: Required<CollectionPreferencesValue>
): C[] {
  return columns.map((column) =>
    column.type === 'action'
      ? column
      : {
          ...column,
          resizable: settings.resizableColumns ? column.resizable : false,
          movable: settings.movableColumns ? (column.movable ?? true) : false,
          divided: settings.columnLines || column.divided
        }
  )
}

export function useCollectionTableProps<T extends object, C extends CollectionColumn>(
  s: CollectionState<T, C>,
  view: CollectionView<T>,
  prefs: Omit<UseCollectionPreferencesReturn, 'loadStored'>,
  filters: UseCollectionFiltersReturn,
  selection: UseCollectionSelectionReturn<T>
): ComputedRef<CollectionTableProps<T, C>> {
  const { sorting, columns } = s
  const { preferences, setPreferences } = prefs

  const orderedColumns = computed<C[]>(() =>
    withSettings(
      withWidths(
        orderColumns(columns.value, preferences.value.columns),
        preferences.value.columnWidths
      ),
      preferences.value
    )
  )

  const columnVisibility = computed<Record<string, boolean>>(() =>
    Object.fromEntries(
      preferences.value.columns
        .filter((c: CollectionColumnPreference) => !c.visible)
        .map((c) => [c.id, false])
    )
  )

  const pageSelectedKeys = computed<string[]>(() =>
    selection.pageKeys.value.filter(selection.isSelected)
  )

  return computed<CollectionTableProps<T, C>>(() => ({
    data: view.items.value,
    columns: orderedColumns.value,
    rowKey: s.itemKey,
    loading: s.loading.value,
    sorting: sorting.value,
    manualSorting: true,
    manualFiltering: true,
    selectable: s.selectionEnabled,
    selectedKeys: pageSelectedKeys.value,
    columnVisibility: columnVisibility.value,
    wrapLines: preferences.value.wrapLines,
    striped: preferences.value.striped,
    density: preferences.value.density,
    'onUpdate:sorting': (value) => filters.setSorting(value ?? []),
    'onUpdate:selectedKeys': (value = []) => selection.applyPageSelection(new Set(value)),
    'onUpdate:columnVisibility': (value = {}) =>
      setPreferences({
        columns: preferences.value.columns.map((c) => ({
          id: c.id,
          visible: value[c.id] !== false
        }))
      }),
    onColumnResize: (_event, { id, width }) =>
      setPreferences({ columnWidths: { ...preferences.value.columnWidths, [id]: width } }),
    onColumnMove: (_event, { order }) =>
      setPreferences({ columns: reorderPreferences(preferences.value.columns, order) })
  }))
}
