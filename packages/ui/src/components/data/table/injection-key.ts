import type {
  Column,
  ColumnOrderState,
  ColumnVisibilityState,
  SortingState,
  Table as TanstackTable
} from '@tanstack/vue-table'
import type { Component, ComputedRef, InjectionKey, Ref } from 'vue'

import type { dataTableFeatures } from '../data-table/lib/table-features'

export type TableRowRecord = Record<string, unknown>

/** The TanStack Table features the data-driven table registers; the first type argument of its TanStack types. */
export type TableEngineFeatures = typeof dataTableFeatures

/** Comparison operators; `within` (a period id such as `7d`) and `between` (epoch-millisecond bounds) back the filter menu's date fields. */
export type TableFilterOperator =
  | 'eq'
  | 'neq'
  | 'contains'
  | 'not-contains'
  | 'starts-with'
  | 'ends-with'
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'in'
  | 'not-in'
  | 'is-empty'
  | 'is-not-empty'
  | 'within'
  | 'between'

/** A filterable value; arrays back the `in` / `not-in` (multi-select) operators. */
export type TableFilterValue = string | number | boolean | Array<string | number>

/** One field `TableFilter` offers: a facet in the menu, a property in the property filter. */
export interface TableFilterField {
  /** Matches a column id / accessorKey so client-side filtering can target the column. */
  id: string
  label: string
  type: 'text' | 'number' | 'select' | 'multi-select' | 'boolean' | 'date'
  /** Allowed operators; defaults are derived from `type` when omitted. */
  operators?: TableFilterOperator[]
  /** Options for `select` / `multi-select` fields. */
  options?: { label: string; value: string | number | boolean }[]
}

/** What TableFilter hosts: the FilterMenu (facets) or the PropertyFilter (typed conditions). */
export type TableFilterType = 'menu' | 'property'

/** One committed filter condition (a chip). */
export interface TableAppliedFilter {
  field: string
  operator: TableFilterOperator
  value: TableFilterValue
  /** Chip label override; otherwise formatted from field + operator + value. */
  label?: string
}

/** JSON-serializable snapshot of every table concern; every field optional for partial restore. */
export interface TableStateSnapshot {
  sorting?: SortingState
  /** Current page, 1-based. */
  page?: number
  /** Rows per page. */
  pageSize?: number
  columnVisibility?: ColumnVisibilityState
  columnOrder?: ColumnOrderState
  globalFilter?: string
  filters?: TableAppliedFilter[]
}

/** Which rows an export writes. */
export type TableExportButtonScope = 'page' | 'filtered' | 'all'

/** Body row density. */
export type TableDensity = 'comfortable' | 'compact'

/** A side a column can move to. */
export type TableHeadCellMoveDirection = 'start' | 'end'

/** Sort state of a column header and its sort button. */
export type TableSortDirection = 'none' | 'ascending' | 'descending'

export const nextSortDirection = (current: TableSortDirection): TableSortDirection =>
  current === 'none' ? 'ascending' : current === 'ascending' ? 'descending' : 'none'

/** Imperative API a Table template ref exposes; type the ref with it, as a generic component has no InstanceType. */
export interface TableExposed<TRecord extends object = TableRowRecord> {
  /** Emits refresh so the app refetches; no-op while loading. */
  reload: () => void
  /** Clears the structured filters and the global search text. */
  clearFilters: () => void
  /** Writes the visible, ordered columns of the chosen rows to a CSV download, or emits export when it is bound. */
  exportCsv: (options?: {
    filename?: string
    scope?: TableExportButtonScope
    rows?: TRecord[]
  }) => Promise<void>
  /** Deep-cloned snapshot of sorting, page and page size, column visibility and order, search and filters. */
  getSnapshot: () => TableStateSnapshot
  /** Writes the given concerns back: sorting and column visibility through their models, the rest into the table state the parts read. */
  setSnapshot: (next: Partial<TableStateSnapshot>) => void
}

export interface TableContext {
  /** Root data-testid; sub-components derive BEM-suffixed ids from it. */
  testId: string
  /** TanStack table instance in data-driven mode; null in composition mode. */
  table: ComputedRef<TanstackTable<TableEngineFeatures, TableRowRecord> | null>
  /** Records of the currently-selected rows (data-driven mode). */
  selectedRows: ComputedRef<TableRowRecord[]>
  /** Count of selected rows. */
  selectedCount: ComputedRef<number>
  /** Clears the current row selection. */
  clearSelection: () => void
  /** Loading flag (data-driven); toolbar controls reflect it. */
  loading: ComputedRef<boolean>
  /** Live tail state; TableLiveButton reflects and drives it. */
  live?: ComputedRef<boolean>
  /** Turns the live tail on or off (TableLiveButton). */
  setLive?: (value: boolean) => void
  /** Fields the mounted TableFilter offers; FilterMenu.ChipGroup labels its chips with them. */
  filterFields: ComputedRef<TableFilterField[]>
  /** TableFilter registers its fields while mounted; returns the unregister function. */
  registerFilterFields?: (fields: () => TableFilterField[]) => () => void
  /** Committed structured filters; TableFilter reflects and drives them. */
  appliedFilters: ComputedRef<TableAppliedFilter[]>
  /** Replace the committed filter set (Apply); the DOM event that committed it comes first. */
  applyFilters: (event: Event, filters: TableAppliedFilter[]) => void
  /** Replace the committed filter set without an event (a bound TableFilter v-model). */
  setFilters?: (filters: TableAppliedFilter[]) => void
  /** Remove one committed filter; the DOM event that removed it comes first. */
  removeFilter: (event: Event, filter: TableAppliedFilter) => void
  /** Clear structured filters and the global search text. */
  clearFilters: () => void
  /** Filter the user asked to edit; TableFilter watches this to reopen the menu at its field. */
  editingFilter: Readonly<Ref<TableAppliedFilter | null>>
  /** Request editing a committed filter (sets `editingFilter`); null clears the request. */
  editFilter: (filter: TableAppliedFilter | null) => void
  /** Serialize the visible/ordered columns + filtered rows to CSV and download (or emit `export`); the triggering DOM event is emitted first. */
  exportCsv: (
    options?: {
      filename?: string
      scope?: TableExportButtonScope
      rows?: Record<string, unknown>[]
    },
    event?: Event
  ) => Promise<void>
  /** Signal a refresh; the root emits `refresh` with the triggering DOM event (the app refetches). */
  reload: (event?: Event) => void
  /** Id a `TableCaption` takes, so the table is labelled by it (`aria-labelledby`). */
  captionId?: string
  /** A `TableCaption` registers while mounted; returns the unregister function. */
  registerCaption?: () => () => void
  /** The list state a composed Table renders under its body rows; null while the app sets none of it. */
  listState?: ComputedRef<TableListState | null>
}

export interface TableListState {
  /** The rows are loading. */
  loading: boolean
  /** Message of a failed load; empty when nothing failed. */
  error: string
  /** More rows exist after the last one. */
  moreRows: boolean
  /** The next rows are loading. */
  loadingMore: boolean
  /** Title of the no-data state; empty uses the locale catalog. */
  emptyTitle: string
  /** Supporting line under the no-data title. */
  emptyDescription: string
  /** Text of the no-match state; empty uses the locale catalog. */
  noMatch: string
  /** A search or filter narrows the rows. */
  filtered: boolean
  /** Try again was pressed. */
  retry: (event: MouseEvent) => void
  /** Load more was pressed. */
  loadMore: (event: MouseEvent) => void
  /** The part that renders the state, loaded on demand by the root. */
  component: Component
}

export const TableInjectionKey: InjectionKey<TableContext> = Symbol('Table')

export interface TableRowGroupContext {
  /** Body rows highlight on hover; header/footer rows do not. */
  hoverable: boolean
  /** Compact density: header cells shrink their height and padding. Set by a compact TableHeader. */
  compact?: boolean
}

export const TableRowGroupInjectionKey: InjectionKey<TableRowGroupContext> = Symbol('TableRowGroup')

export interface TableColumn {
  /** Column id; falls back to accessorKey. */
  id?: string
  /** Field read from each row record. */
  accessorKey?: string
  /** Header label (overridden by a `header-<id>` slot). */
  header?: string
  /** Allow sorting on this column; overrides the table-wide `sortable`. */
  sortable?: boolean
  /** Flex weight; the principal column takes one step more than any other column (see `principal`). */
  grow?: 1 | 2 | 3
  /**
   * Mark this as the principal column: it defaults to `grow: 2`, or `grow: 3` in a DataTable where
   * another column sets `grow: 2` or more, so it always takes the largest share. When no column
   * sets it, the first non-action column is principal.
   */
  principal?: boolean
  /** Pin this column to the start or end edge. */
  frozen?: 'start' | 'end'
  /** Fixed width (px) — needed for a frozen column that precedes another frozen column on the same edge, so sticky offsets can be summed. */
  width?: number
  /**
   * Minimum width (px). The column resolves to the widest of this floor and its own content (its header, with
   * the sort affordance, and every rendered cell) — one width for the whole column, so a chip column reserves
   * nothing it is not using and never clips a chip. `width` wins when both are set. A column with a
   * minWidth and no grow is a short value: it keeps its content width and leaves the spare width to the
   * principal, long-text and grow columns.
   */
  minWidth?: number
  /** Cell alignment; end aligns a number column, which then keeps its content width like a short value. */
  align?: 'start' | 'center' | 'end'
  /** Body cell type (action renders a 40px trailing cell, auto-pinned to the right edge). */
  type?: 'default' | 'action'
  /** Drag-to-resize on this column's header (defaults true; frozen and action columns never resize). */
  resizable?: boolean
  /** Draws a grip in this column's header that drags it, or moves it with the arrow keys, among its neighbours (defaults false; frozen and action columns never move). */
  movable?: boolean
  /** Draws a line on this column's end edge, in its header and every row (defaults false; the last column of a row never draws one). */
  divided?: boolean
  /** Column label in CollectionPreferences and the stacked layout when `header` is not a string. */
  label?: string
  /** Lists the column as hideable in CollectionPreferences (defaults true; action columns default false). */
  hideable?: boolean
  /** Shows the column while the table is narrower than var(--container-sm) (defaults true); set false on a column whose value the principal cell already repeats there. */
  narrow?: boolean
  /** Where the stacked layout draws this column's label: `leading` beside the value (default), `above` on its own line, `hidden` for none (an empty value then drops its line). */
  stackedLabel?: 'leading' | 'above' | 'hidden'
  /** Opt this column into columnOrder serialization. */
  orderable?: boolean
}

/** Scope of a data-driven cell slot named cell- plus the column id. */
export type TableCellSlotProps<TRecord, TValue> = {
  /** The row record, typed from the data prop. */
  row: TRecord
  /** The cell value, read through the column accessorKey. */
  value: TValue
}

/** Scope of a data-driven header slot named header- plus the column id. */
export type TableHeaderSlotProps<TRecord extends object> = {
  /** The TanStack column. */
  column: Column<TableEngineFeatures, TRecord, unknown>
}

/** Scope of the toolbar and filters slots. */
export type TableToolbarSlotProps<TRecord extends object> = {
  /** The TanStack table instance in data-driven mode; undefined in composition mode. */
  table: TanstackTable<TableEngineFeatures, TRecord> | undefined
  /** Records of the selected rows. */
  selectedRows: TRecord[]
  /** Number of selected rows. */
  selectedCount: number
  /** Clears the row selection. */
  clearSelection: () => void
  /** Mirrors the loading prop. */
  loading: boolean
}

/** Data-driven cell slots: a column whose id is a field of the row gets that field's type as value. */
export type TableCellSlots<TRecord> = {
  [K in keyof TRecord & string as `cell-${K}`]?: (
    props: TableCellSlotProps<TRecord, TRecord[K]>
  ) => unknown
} & {
  [name: `cell-${string}`]: (props: TableCellSlotProps<TRecord, unknown>) => unknown
}

/** Data-driven header slots, one per column id. */
export type TableHeaderSlots<TRecord extends object> = {
  [name: `header-${string}`]: (props: TableHeaderSlotProps<TRecord>) => unknown
}
