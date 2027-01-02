import type { ColumnDef, Header, Row, Table } from '@tanstack/vue-table'
import type { ComputedRef, InjectionKey, Ref, VNodeChild } from 'vue'

import type { DataTableView } from './composables/use-data-table-view'
import type { dataTableFeatures } from './lib/table-features'

export type DataTableRecord = Record<string, unknown>
export type DataTableFeatures = typeof dataTableFeatures
export type DataTableEngine = Table<DataTableFeatures, DataTableRecord>
export type DataTableColumnDef = ColumnDef<DataTableFeatures, DataTableRecord, unknown>
export type DataTableRow = Row<DataTableFeatures, DataTableRecord>
export type DataTableHeader = Header<DataTableFeatures, DataTableRecord, unknown>

/** Settings DataTablePagination hands the table while it is mounted, its bar included. */
export interface DataTablePagingOptions {
  /** The app pages the rows itself; the table renders `data` as one page. */
  manual: boolean
  /** Total row count of a manual table. */
  total?: number
  /** Renders the part's bar; the table calls it under the viewport. */
  bar: () => VNodeChild
}

/** Paging state DataTablePagination reads and drives. */
export interface DataTablePagingContext {
  /** A pagination part is mounted. */
  active: ComputedRef<boolean>
  /** Settings of the mounted pagination part; the table renders its bar from them. */
  options: ComputedRef<DataTablePagingOptions | null>
  /** Current page, 1-based. */
  page: ComputedRef<number>
  /** Rows per page. */
  pageSize: ComputedRef<number>
  /** Rows across every page. */
  total: ComputedRef<number>
  /** Moves to a page, 1-based. */
  setPage: (page: number) => void
  /** Changes the page size and returns to the first page. */
  setPageSize: (size: number) => void
  /** Registers the part's settings while it is mounted; returns the unregister function. */
  register: (options: () => DataTablePagingOptions) => () => void
}

/** Load-more state DataTableLoadMore reads and drives. */
export interface DataTableLoadMoreContext {
  /** Rows the table renders; the part hides while there are none. */
  rowTotal: ComputedRef<number>
  /** The first rows of a long list are still mounting; the part waits for them. */
  lazy: ComputedRef<boolean>
  /** The next rows are loading; the grid reports itself busy. */
  loading: Readonly<Ref<boolean>>
  /** Marks the next rows as loading. */
  setLoading: (loading: boolean) => void
}

/** What the toolbar band and the filters band render from. */
export interface DataTableToolbarContext {
  /** Scope of the toolbar and filters slots. */
  scope: ComputedRef<Record<string, unknown>>
  /** Committed structured filters; the filters band shows while there are some. */
  filterCount: ComputedRef<number>
}

/** Column layout values one body or skeleton cell reads. */
export interface DataTableColumnView {
  type: 'default' | 'action'
  grow: 1 | 2 | 3
  align: 'start' | 'center' | 'end'
  frozen: 'start' | 'end' | undefined
  style: Record<string, string> | undefined
  cellClass: string | undefined
  stackedField: boolean
  stackedLabel: 'leading' | 'above' | 'hidden'
  principal: boolean
  divided: boolean
  /** Record field the cells read. */
  field: unknown
  /** Label of the cells of a stackable table. */
  label: string | undefined
}

/** The grip column of a reorderable table. */
export interface DataTableReorderView {
  active: ComputedRef<boolean>
  locked: ComputedRef<boolean>
  frozen: ComputedRef<boolean>
  hintId: string
  message: ComputedRef<string>
  dragId: Ref<string | null>
  orderedCount: ComputedRef<number>
  dropOf: (id: string) => 'before' | 'after' | undefined
  canMove: (id: string) => boolean
  labelOf: (id: string, index: number) => string
  canStep: (id: string, key: string) => boolean
  step: (event: MouseEvent | KeyboardEvent, id: string, key: string) => void
  onKeydown: (event: KeyboardEvent, id: string) => void
  onPointerdown: (event: PointerEvent, id: string) => void
  onPointermove: (event: PointerEvent) => void
  onPointerup: (event: PointerEvent) => void
  onPointercancel: () => void
}

export interface DataTableContext {
  /** Paging state; DataTablePagination drives it. */
  paging: DataTablePagingContext
  /** Load-more state; DataTableLoadMore drives it. */
  loadMore: DataTableLoadMoreContext
  /** Root data-testid. */
  testId: ComputedRef<string>
  /** The table is loading its first rows. */
  loading: ComputedRef<boolean>
  /** The toolbar and filters bands. */
  toolbar: DataTableToolbarContext
  /** What the private parts render from. */
  view: DataTableView
}

export const DataTableInjectionKey: InjectionKey<DataTableContext> = Symbol('DataTable')
