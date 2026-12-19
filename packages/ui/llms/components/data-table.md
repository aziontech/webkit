---
title: "Data Table"
description: "The data-driven table: pass `data` + `columns` and it renders the header, rows, selection, sorting, empty / loading / error states itself, through the same `Table` parts (`Table.Header`, `Table.Row`, `Table.HeadCell`,…"
import: "@aziontech/ui/data-table"
structure: monolithic
stability: ga
url: https://design.azion.run/components/data-table
md_url: https://design.azion.run/components/data-table.md
json_url: https://design.azion.run/components/data-table.json
---

# Data Table

> The data-driven table: pass `data` + `columns` and it renders the header, rows, selection, sorting, empty / loading / error states itself, through the same `Table` parts (`Table.Header`, `Table.Row`, `Table.HeadCell`, `Table.Cell`), so its markup, tokens and accessibility are those of [`table`](table.md). The headless **`@tanstack/vue-table`** engine lives here and only here: a hand-composed `Table` never loads it. A top **toolbar band** (`title` / `toolbar` / `filters` slots) sits above the scroll viewport for a title, the context-aware `Table.*` toolbar parts (search, filter, export, refresh, live) and removable filter chips; the `toolbar` and `filters` slots are scoped with the TanStack `table` instance so the consumer can drive filtering, global search and column visibility through the table's own methods. Optional features are **companion parts** that read the table's context: `DataTablePagination` in the `pagination` slot pages the rows and hands its [`Pagination`](pagination.md) bar to the band under the viewport, `DataTableLoadMore` in the `load-more` slot asks for the next rows, `DataTableSkeleton` in the `loading` slot sets the row count of a first load, and the toolbar parts own the search text, the structured filters, the live tail and the export rows. A root-only table loads none of them. **Engine.** DataTable is driven by **`@tanstack/vue-table`** 9 (`useTable` with one stable `tableFeatures` set: column filtering, global filtering, column visibility and order, row sorting, expanding, selection and pagination, with the filtered, sorted, expanded and paginated row models and the `alphanumeric`, `text`, `datetime` and `basic` sort functions), covering sorting, pagination, row selection, column visibility, and global filtering: client- and server-side (`manualSorting` / `manualFiltering` on the root, `manual` on `DataTablePagination`). It is a pure-logic library (no markup/styles/positioning/animation), granted narrowly to the table family (this component and the editable `data-grid` that builds on it) per § Exceptions; rendering stays 100% in our primitives. State is exposed via v-model in Azion UI shapes: `sorting`, `selectedKeys`, `columnVisibility` and `openKeys` on the root, `page` + `pageSize` on `DataTablePagination`, the search text on `TableSearch`, the structured filters on `TableFilter` and the live tail on `TableLiveButton`; the component adapts them to the engine internally, and `getSnapshot` / `setSnapshot` read and write all of them at once. `@tanstack/virtual` remains forbidden: the opt-in `virtual` mode windows the rows itself (spacer padding above and below the rendered slice, sized from a height index: each rendered row is measured with a `ResizeObserver`, rows not yet rendered take the average of the first rows measured (48 px before the first row is measured), and when a row above the rows in view changes height the scroll position moves by the same amount so the rows in view stay still). Without `virtual`, a list of more than 200 rows renders its first 50 rows and mounts the rest as a spacer below them nears the viewport (an `IntersectionObserver`), so a long page costs what is on screen. **Toolbar & imperative API.** The toolbar band composes context-aware controls that drive the table through the injected context with no wiring: `TableFilter` (the slot that hosts `FilterMenu` with `type="menu"`, or `PropertyFilter` with `type="property"`, over its `fields`), `FilterMenu.ChipGroup` with no `fields` in the `filters` slot (the applied fields of the menu type, labelled by the fields the mounted `TableFilter` registers), `CollectionPreferences` with no `columns` (visible columns and their order, written back on Confirm), `TableSearch` (the global text filter, `v-model`), `TableExportButton` (CSV download, `rows` for every match), `TableRefreshButton` and `TableLiveButton` (the live tail, `v-model`). Structured filters are a first-class model (`TableFilter` `v-model`, a `TableAppliedFilter[]` distinct from the free-text search) mapped to the TanStack column filters client-side, or emitted for a server refetch under `manualFiltering`. A `loading` prop renders skeleton rows for dynamic (server-side) data. The root exposes a **curated imperative API** via `defineExpose` (`reload`, `clearFilters`, `exportCsv`, `getSnapshot`, `setSnapshot`) so controls or logic outside the table can drive it through a template ref, and a serializable `TableStateSnapshot` (`sorting` / `page` / `pageSize` / `columnVisibility` / `columnOrder` / `globalFilter` / `filters`) is read with `getSnapshot` and written back with `setSnapshot`: the component stays router-agnostic, so the consuming app owns any URL / localStorage persistence. CSV serialization lives in a pure util at `@aziontech/ui/utils/csv` (`toCsv` + `downloadCsv`). **Types** (declared in `injection-key.ts`, re-exported for consumers): `TableFilterOperator` = `'eq' | 'neq' | 'contains' | 'not-contains' | 'starts-with' | 'ends-with' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'not-in' | 'is-empty' | 'is-not-empty' | 'within' | 'between'` (`within` holds a period id (`24h`, `7d`, `30d`, `3m`) and matches dates inside that window ending now; `between` holds `[start, end]` epoch milliseconds, either one `''` for an open bound; both read the cell as a `Date`, a timestamp or a parseable date string); `TableFilterType` = `'menu' | 'property'`; `TableFilterField` = `{ id: string; label: string; type: 'text' | 'number' | 'select' | 'multi-select' | 'boolean' | 'date'; operators?: TableFilterOperator[]; options?: { label: string; value: string | number | boolean }[] }`; `TableAppliedFilter` = `{ field: string; operator: TableFilterOperator; value: string | number | boolean | Array<string | number>; label?: string }`; `TableStateSnapshot` = `{ sorting?: SortingState; page?: number; pageSize?: number; columnVisibility?: ColumnVisibilityState; columnOrder?: string[]; globalFilter?: string; filters?: TableAppliedFilter[] }` (every field optional so `setSnapshot` accepts a partial; JSON-serializable). `TableEngineFeatures` is the feature set the engine registers and the first type argument of the TanStack types in the slot scopes: the `toolbar` and `filters` scope's `table` is `Table<TableEngineFeatures, TRow>` and a header slot's `column` is `Column<TableEngineFeatures, TRow, unknown>`. **Collections.** `useCollection` (`@aziontech/ui/use-collection`) drives DataTable in both client and server modes: `tableProps` binds `data` (one page), `columns` (ordered by the saved preferences), `rowKey`, `loading`, `sorting`, `manualSorting` / `manualFiltering`, `selectable`, `selectedKeys`, `columnVisibility` and the three display preferences (`density`, `wrapLines`, `striped`) together with their update handlers, in one `v-bind`; `paginationProps` binds `DataTablePagination` (`v-bind="paginationProps" manual`: `page`, `total`, `pageSize`, `pageSizeOptions` and their handlers). The table keeps rendering one page; the composable owns filtering, sorting, paging and selection across pages, so `exportItems` given to `TableExportButton` `rows` hands the export every match rather than the page: in client mode the matching items (or every item for the `all` scope), in server mode what the collection's `exportAll` callback loads (the loaded page when there is none). **Cell presets and reordering.** The six `TableCell*` presets (each its own import, `@aziontech/ui/table-cell-<name>`) render the cells every list repeats, each inside a `#cell-<id>` slot: `TableCellLink` (a name that leaves the screen: an optional muted leading glyph (`icon`) for the provider or resource type, a 12 px external mark, a tooltip naming the destination, underline on hover, no mark without a destination; optional `+N` overflow through `OverflowCount` and a copy button pinned to the end edge), `TableCellId` (an identifier with its copy button), `TableCellStatus` (a `StatusIndicator`: a severity dot and the label, a spinner while `loading`), `TableCellTags` (as many tags as fit, the rest behind `+N`), `TableCellTime` (avatar of the author plus a relative time that updates every minute, or counts from the nearest `ConfigProvider`'s `now`, the absolute time on the tooltip and for screen readers; with no provider `now`, a server render prints the UTC date and the cell switches to the relative time once mounted, so hydration never mismatches) and `TableCellActions` (the row menu named after the row). `reorderable` adds a leading grip column: drag a grip with the pointer, or focus it and press Arrow Up, Arrow Down, Home or End; the table emits `update:data` with the reordered records and `reorder` with `{ from, to, row }`, announces every move through the page's one live region (`useAnnouncer`) and locks while a sort is applied (the grip names the way out, and a third click on the sorted header, or its sort button, clears the sort: ascending > descending > unsorted); `rowReorderable` keeps chosen rows (a pinned default) in place.

- Import: `import DataTable from '@aziontech/ui/data-table'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [data-table.json](data-table.json)

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Common mistakes](#common-mistakes) · [Related](#related) · [API](#api) · [v-model](#v-model) · [States](#states) · [Accessibility](#accessibility) · [Right-to-left](#right-to-left) · [Responsive](#responsive) · [Internationalization](#internationalization) · [Examples](#examples)

## Usage

The engine renders the table from `data` + `columns`; the toolbar controls and cell presets are each their own import (`table-search`, `table-cell-status`):

```vue
<script setup>
  import { ref } from 'vue'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import TableSearch from '@aziontech/ui/table-search'

  const sorting = ref([])
  const selectedKeys = ref([])
  const data = ref([{ id: '1', name: 'acme-prod', status: 'Active' }])
  const columns = [
    { accessorKey: 'name', header: 'Name', sortable: true, grow: 2, frozen: 'start' },
    { accessorKey: 'status', header: 'Status', sortable: true }
  ]
</script>

<template>
  <DataTable
    :data="data"
    :columns="columns"
    sortable
    selectable
    max-height="480px"
    v-model:sorting="sorting"
    v-model:selected-keys="selectedKeys"
    @row-click="(event, row) => console.log(row)"
  >
    <template #title>Workloads</template>
    <template #toolbar>
      <TableSearch placeholder="Search" />
    </template>
    <template #filters="{ table }">
      <Chip
        v-if="table.atoms.globalFilter.get()"
        :label="table.atoms.globalFilter.get()"
        removable
        @remove="() => table.setGlobalFilter('')"
      />
    </template>
    <template #cell-status="{ value }">
      <Tag>{{ value }}</Tag>
    </template>
    <template #pagination>
      <DataTablePagination :page-size="25" />
    </template>
  </DataTable>
</template>
```

A full list: the toolbar controls are context-aware (they read the injected table), so they need no wiring; the app saves `tableEl.value.getSnapshot()` where it wants and refetches on `@refresh`:

```vue
<script setup>
  import { ref } from 'vue'
  import CollectionPreferences from '@aziontech/ui/collection-preferences'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import TableExportButton from '@aziontech/ui/table-export-button'
  import TableFilter from '@aziontech/ui/table-filter'
  import TableRefreshButton from '@aziontech/ui/table-refresh-button'
  import TableSearch from '@aziontech/ui/table-search'

  const tableEl = ref()
  const filters = ref([])
  const data = ref([{ id: '1', name: 'acme-prod', status: 'active' }])
  const columns = [
    { accessorKey: 'name', header: 'Name', sortable: true, principal: true },
    { accessorKey: 'status', header: 'Status', sortable: true },
    { id: 'actions', type: 'action', hideable: false }
  ]
  const filterFields = [
    { id: 'name', label: 'Name', type: 'text' },
    {
      id: 'status',
      label: 'Status',
      type: 'select',
      options: [{ label: 'Active', value: 'active' }]
    }
  ]
</script>

<template>
  <DataTable
    ref="tableEl"
    :data="data"
    :columns="columns"
    sortable
    selectable
    @refresh="refetch"
  >
    <template #title>Workloads</template>
    <template #toolbar>
      <TableSearch placeholder="Search" />
      <TableFilter
        v-model="filters"
        :fields="filterFields"
        type="property"
      />
      <CollectionPreferences :sections="['columns']" />
      <TableExportButton filename="workloads.csv" />
      <TableRefreshButton />
    </template>
    <template #cell-status="{ value }">
      <Tag>{{ value }}</Tag>
    </template>
    <template #pagination>
      <DataTablePagination />
    </template>
  </DataTable>
</template>
```

For a query language of your own (e.g. AQL), bind `PropertyFilter` in `query` mode yourself; drive the table imperatively through the ref (`tableEl.value.clearFilters()`, `tableEl.value.exportCsv()`, `tableEl.value.getSnapshot()` / `setSnapshot(snapshot)`). The app owns URL / localStorage persistence: encode the `getSnapshot()` result where it wants and pass it back to `setSnapshot()`; the component never touches the router.

## When to use

- Use DataTable for records that share columns: any console list of resources people scan, sort and act on.
- Records with the same fields shown in rows and columns, where the reader compares, sorts, selects or acts on rows (resource lists, logs, usage breakdowns): use DataTable for read-and-act lists of repeated records.
- A list needs a toolbar for search, structured filters, column visibility, CSV export or refresh: the `Table.*` toolbar parts drive the DataTable through context.
- Server-backed data that pages, sorts or filters on the API: `manual-sorting`, `manual-filtering` and a `manual` `DataTablePagination` emit the state instead of slicing locally.
- Thousands of rows (`virtual`), tree rows (`get-sub-rows`), reorderable rows, infinite loading or a live tail.

## When not to use

- A small, static table or one whose cells need a layout the column model cannot express: compose it by hand with `table` (no engine in the bundle).
- People edit many cells of many records in place, spreadsheet-style: use `data-grid`.
- A short list of same-field rows added and removed inside a form (environment variables, headers): use `attribute-editor`.
- A short titled preview of a longer listing on a marketing page: use `listing-table-section`.
- A feature-by-feature comparison of Azion with a competitor: use `competitor-comparison-section`.
- Rows of mixed content (media, title, description, actions) that do not share columns: use `item`.
- The same records as a grid of cards: use `card-list` (same collection, card layout).
- In a docs Markdown page or the site's page JSON. DataTable is app-only: it drives app state (sorting, selection, paging, filters) through its engine, so it has no `DocMarkdown` tag and no page JSON entry. A docs page writes a Markdown pipe table; the site uses `listing-table-section`.

## Do

- For repeated data, pass `data` + `columns` and customize cells with the `cell-<columnId>` / `header-<columnId>` slots instead of composing N rows by hand. Compose `Table` by hand only for small, static tables.
- Give rows a stable id under `row-key` (default `'id'`); selection and `v-model:selected-keys` are keyed by it.
- When the principal cell repeats another column's value in a phone summary line (a status under the name), set `narrow: false` on that column so a narrow table shows the principal and the actions columns only, never a clipped sliver of the repeated one. When every column after the principal is `narrow: false` or an actions column, the narrow principal drops its half-width cap and runs to the actions column or the row edge, so no empty band sits where the hidden columns were.
- Mark the row-actions column `type: 'action'` so it pins to the trailing edge; give chip or short-token columns a `minWidth` rather than a fixed `width`, and number columns `align: 'end'` with no `grow`: both keep their content width and leave the spare width to the text columns.
- Give `TableCellTime` dates from your data. Where the text must not depend on when it renders (an example, a test, a server render the browser hydrates), set `now` on the app's `ConfigProvider` and count sample dates back from that constant; never build them from `Date.now()` / `new Date()` in setup.
- Drive loading through the `loading` prop (skeleton rows, `aria-busy`) and keep the `empty` slot for no-data copy: do not swap the table for a spinner.
- A list that expects a few rows sets its first-load count with `<DataTableSkeleton :rows="3" />` in the `loading` slot and keeps `data` empty while it loads: do not pass placeholder records to size the skeleton.
- On a phone a console list keeps its grid and scrolls sideways (the default). Set `stackable` only for a short list read one record at a time on a narrow, phone-first surface (a marketing listing, a summary in a side panel), where a card per row reads better than a scroll; never on a resource index, a log or a list compared across columns.
- Type the rows, not the slot: pass a typed `data` (`ref<Domain[]>([])`, or a literal array) and destructure `#cell-name="{ row, value }"`, `row` is a `Domain` and `value` is `Domain['name']`. Keep a column's `id` equal to its `accessorKey` (or leave `id` out) so the typed `value` is the field the cell shows. Do not annotate the slot scope by hand or cast `row as Domain`; a wrong field (`row.nmae`) should be a type error.
- Place `TableSearch`, `TableFilter`, `CollectionPreferences`, `TableExportButton` and `TableRefreshButton` in the `toolbar` slot with no `v-model` wiring: they read the table from context. Import each from its own entry (`@aziontech/ui/table-search`); they are not attached to the `table` compound.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `enableSorting` is now `sortable`.
- `enableRowSelection` is now `selectable`.
- `rowSelection` is now `selectedKeys`.
- `expanded` is now `openKeys`.
- `pagination` was removed: the page moved to DataTablePagination: <template #pagination><DataTablePagination v-model:page="…" /></template> (1-based; import DataTablePagination from '@aziontech/ui/data-table-pagination').
- `state` was removed: read the state with tableEl.value.getSnapshot() and write it back with tableEl.value.setSnapshot(snapshot) through a template ref.
- `initialState` was removed: call tableEl.value.setSnapshot(snapshot) once the table is mounted (a template ref and onMounted).
- `paginated` was removed: paging is a companion part: import DataTablePagination from '@aziontech/ui/data-table-pagination' and place it in the DataTable pagination slot: <template #pagination><DataTablePagination /></template>; without it every row renders.

## Related

- [table](table.md): the parts DataTable renders through, and the hand-composed table for small static content; its toolbar parts and cell presets go in DataTable's slots.
- [data-grid](data-grid.md): the editable, spreadsheet-like grid; use it when cells are edited in place.
- [pagination](pagination.md): the page strip; `DataTablePagination` in the `pagination` slot wires it, and the table renders it under the viewport.
- [listing-table-section](listing-table-section.md): marketing section that composes `table` for a linked preview of a list.
- [empty-state](empty-state.md): the pattern behind the table's default `empty` slot; override the slot for resource-specific copy and actions.
- [item](item.md): list rows without a column structure.
- [filter-menu](filter-menu.md): Use FilterMenu when people filter by picking known values per field (status, region, owner) and see them as chips, the default console list filter; `TableFilter` hosts it by default.
- [property-filter](property-filter.md): Use PropertyFilter when people type queries with operators (Status = Active, Requests > 100) or free text they want to keep; `TableFilter type="property"` hosts it wired to the table (AND only).
- [collection-preferences](collection-preferences.md): Use CollectionPreferences for every 'how this list looks' setting: page size, visible and ordered columns, density, wrap; with no `columns` inside the toolbar it edits this table's columns.

## API

Props, events and slots: [data-table/api.md](data-table/api.md).

### Parts

- `DataTablePagination`: `@aziontech/ui/data-table-pagination`
- `DataTableLoadMore`: `@aziontech/ui/data-table-load-more`
- `DataTableEmpty`: `@aziontech/ui/data-table-empty`
- `DataTableSkeleton`: `@aziontech/ui/data-table-skeleton`

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:data` | `TRow[]` | `[]` | `update:data` | Row records (`defineModel`, default `[]`). One-way `:data` is the common case; `reorderable` writes the records in their new order back, so bind `v-model:data` to keep the order. |
| `v-model:sorting` | `SortingState` | `undefined` | `update:sorting` | TanStack `SortingState` (`defineModel`). Uncontrolled it starts unsorted; `setSnapshot()` writes it too. |
| `v-model:selected-keys` | `string[]` | `undefined` | `update:selectedKeys` | Keys of the selected rows, read from `rowKey` (`defineModel`), the same shape as DataGrid, Tree and CardList. |
| `v-model:column-visibility` | `ColumnVisibilityState` | `undefined` | `update:columnVisibility` | TanStack `ColumnVisibilityState` (`defineModel`). |
| `v-model:open-keys` | `string[]` | `undefined` | `update:openKeys` | Tree rows: keys of the open rows (`defineModel`), the same shape as Tree and SidebarMenu. Uncontrolled it starts collapsed; written after a toggle by pointer or keyboard. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `selected`
- Data states: `loading` (skeleton rows, `aria-busy`; as many rows as are already shown, or with no rows yet the `rows` of a `DataTableSkeleton` in the `loading` slot, else the page size capped at 10, so a first load is no taller than a typical page; `DataTablePagination` states no count it does not know, see Sub-components), `error` (the `error` prop set: rows replaced by the danger `EmptyState` announced as an alert, or by the `error` slot in an `alert` region, `__error`; Try again `__retry`), `empty` (no rows: the `empty` slot, `__empty`), no match (no rows while the search text or an applied filter is set and no `empty` slot is passed: a neutral `EmptyState`, `__no-match`, with a Clear filters button `__clear-filters` that clears both). Precedence: loading, then error, then no match, then empty.
- Load states: the states render inside the scroll viewport under the header row, so the toolbar band and the header keep their place. `loading` draws skeleton rows of the columns. Empty (no data) draws the neutral `EmptyState` (`table.emptyTitle`). A failed load (`error`) is never shown as empty: a danger `EmptyState` (`severity="danger"`, `role="alert"`) with `table.errorTitle`, the `error` message and a Try again button that emits `retry` (or `refresh` when the app listens only to that) and shows only when the app listens to one of them. No match: a search or filter that hides every row shows `table.noMatch` (No matching rows) with a Clear filters button, distinct from empty. Both blocks are `DataTableEmpty`, whose `emptyTitle`, `emptyDescription` and `noMatch` change their text. Each change of state (loading starts, rows arrive, a failed load, empty, no match, a new row count under a search or filter, the next rows loaded) is spoken through the page's one live region by the shared `useListState`. A `DataTableEmpty` in the `empty` slot hands its `emptyTitle` and `noMatch` to that announcement, so a screen reader hears the words on screen; the catalog sentences are spoken only when it sets none. Not enough data: one row is still data, so there is no separate not-enough-data state.
- Fill the box (`data-empty`): while a state replaces the rows (error, empty or no match, never loading), the root and its `__scroll` frame set `data-empty` and grow (`flex-1`) to the height their flex column parent gives them, and the state block centres in the space under the header row, so an empty list page shows one frame down to the bottom of the page with the pagination band at its foot. A parent with no height leaves the table at its content height; the rows never stretch it.
- Bounded width: a flexible or `minWidth` column's content never sets the width of the table (its cells are size-contained); the table fills its box and truncates cell text when the box is narrower than the content, and scrolls sideways only when the column floors do not fit. Only a fixed `width` and a user resize can make the row wider than its box.
- Column widths across data states: a flexible column (no `width` or `minWidth`) is never narrower than its header, sort affordance included, so no header label truncates in the empty or loading table; once rows have rendered, the table keeps each flexible column's loaded width while it reloads, errors or empties, so a refresh or a filter with no match does not reflow the columns.
- The viewport is always a scroll container (`overflow: auto`): horizontal scroll is automatic when columns overflow; vertical scroll engages only when `maxHeight` constrains the content.
- `data-state` on TableRow: `selected` | `unselected`; `data-selected` mirrors the `selected` prop; `aria-selected` set when selected.
- `data-type` on TableHeadCell (`default` | `checkbox` | `action` | `slot`) and TableCell (`default` | `checkbox` | `action`).
- `data-align` on head/body cells: `start` | `center` | `end`.
- `data-grow` on head/body cells: `1` | `2` | `3` (flex weight).
- `data-sortable` and `data-sort` (`none` | `ascending` | `descending`) on TableHeadCell; `aria-sort` mirrors `data-sort`.
- `data-sort` (`none` | `ascending` | `descending`) on TableSortButton.
- `data-clickable` on TableCell mirrors the `clickable` prop.
- Stacked select-all (`selectable`): in the stacked layout the header checkbox is hidden (`display: none`, so it leaves the accessibility tree); a visible, labelled **Select all rows** checkbox sits above the stacked rows (`__stacked-select-all`) and toggles the page, with the same indeterminate state.
- Per-row selectability (`rowSelectable`): a row the function rejects renders an empty selection cell, ignores `selectOnRowClick` and is skipped by Select all; the header checkbox reads `all` when every selectable row is selected.
- Virtual rows (`virtual`): only the rows in view plus 8 above and below render; the slice starts on an even row so stripes stay put; rows of different heights (`wrapLines` with long text) are measured as they render and the rows in view do not shift while scrolling; the root sets `aria-rowcount` and each row `aria-rowindex`. Skeleton and stacked layouts render every row.
- Long lists (more than 200 rows, not `virtual`): the first 50 rows render, a spacer (`__lazy-rows`, `aria-hidden`) stands in for the rest and more rows mount as it nears the viewport, until every row is in the DOM; while rows are still missing the root sets `aria-rowcount` and each row `aria-rowindex`. When `data`, the sort or a filter changes, the mounted rows drop back to the ones within reach of the viewport (at least 50), so a sort after scrolling to the end and back does not patch every row.
- Infinite loading: `DataTableLoadMore` in the `load-more` slot.
- Live tail (`TableLiveButton` `v-model`): turning it on scrolls the viewport to the top and remembers the first row; once newer rows arrive above it, that row carries `data-live-boundary` and draws a 2 px success-coloured line on its top edge. While live and scrolled to the top, new rows keep the viewport at the newest row; scrolled down, the rows in view stay still. Turning it off clears the boundary.
- Responsive toolbar: the root is the `@container/table`; the toolbar wraps, and below `@md` of the table the `toolbar` slot moves under the title and starts at the start edge. `Table.Toolbar` wraps its controls.
- Hover-free devices: a sortable header shows its sort affordance where the pointer cannot hover (`@media (hover: none)`).
- Reorderable rows (`reorderable`): a 40 px leading column holds a grip `IconButton` per row (`data-reorder-handle`), frozen at the start edge when other columns are; the row being dragged sets `data-dragging` (dashed accent outline, 60% opacity) and the row under the pointer `data-drop="before" | "after"` (a 2 px accent line on that edge). While a sort is applied every grip is disabled and its description says to clear the sort.

## Accessibility

- Keyboard map: `Tab` focuses the sort button of each sortable column (one tab stop per column, as in the APG sortable table: the header cell itself is not focusable and carries `aria-sort`) and interactive cell content; `Enter`/`Space` on the sort button moves the sort one step (ascending, descending, then unsorted); row click is mouse/touch (no keyboard trap). The principal column still carries a real link or button (`TableCellLink`, or the `cell-<id>` slot with an anchor, as the Default example does), which keyboard and screen-reader users reach with `Tab` (WCAG 2.1.1).
- Keyboard rows (the console keyboard standard, `rules/azion-ui-keyboard.md`): when the table has a `row-click` or a `row-remove` listener (or tree rows), body rows become one roving tab stop (one row `tabindex="0"`, the rest `-1`, the last focused row kept as the stop) with the same inset ring as tree rows. `Arrow Down` / `Arrow Up` move between rows, `Home` / `End` go to the first / last row, `Enter` emits `row-click` with the key press, `Space` toggles the row's selection when `selectable` allows it, and `Delete` / `Backspace` emits `row-remove` (never with `⌘`, `Ctrl`, `Alt` or `Shift` held). The links and buttons inside the rows leave the `Tab` order once focus enters the table (the WAI-ARIA grid model), so the table is one stop however many controls a row holds: `Arrow Right` or `F2` on a row (or `Enter` when the row has no `row-click`) moves focus to its first visible control, `Arrow Right` / `Arrow Left` move between the row's controls (`Arrow Left` from the first returns to the row), `Arrow Down` / `Arrow Up` move to the control at the same place in the next / previous row (or that row), and `Esc` returns focus to the row. Tree rows keep `Arrow Right` / `Arrow Left` for expanding and use `F2`. A key a control handles itself (it calls `preventDefault`: the reorder grip, a menu trigger) and every key in a text field but `Esc` belong to that control. When the row that holds the tab stop leaves `data`, the row now at its index (else the last row) takes the stop in the same render, so a dialog that returns focus to the tabbable after its removed trigger lands on that row. When the row that held focus leaves `data` and focus fell to the page (the delete was confirmed in a dialog that closed, or the row itself was focused), or a closing dialog put it on the table's own footer (the removed row was the last one), focus moves to the row now at its index, else the previous row, else the table element (`tabindex="-1"`, ring on `focus-visible`); it waits while a modal layer is open, and leaves focus alone when the person moved it elsewhere. Without those listeners body rows are not focusable.
- ARIA and markup: DataTable renders through the native `Table` parts. The grid element inside the scroll viewport (testid `<testid>__table`) is a `table` (with `role="treegrid"` for tree rows), not the root: the root also holds the toolbar, applied filters, the focusable scroll viewport, the stacked select-all, the empty state and the pagination, none of which may sit inside a `table`. Every `aria-*` attribute passed to `DataTable` (`aria-label`, `aria-labelledby`, `aria-describedby`…) is forwarded to that element, as are `aria-busy` (loading) and `aria-rowcount` (windowed); every other attribute stays on the root. The pagination is a plain region under the viewport (`DataTablePagination`, a `TableFooter`), and the `caption` slot renders as the table's `caption`. The header is a `thead`, the rows a `tbody` of `tr`, header cells `th` with `aria-sort` when sortable, body cells `td`; selected rows set `aria-selected`. Virtual rows put an `inert` spacer row before and after the rendered window, and the long-list placeholder is an `inert` row too, so neither reaches assistive technology.
- Virtual rows keep their position for assistive technology: `aria-rowcount` on the `table` element (rows + header) and `aria-rowindex` on each rendered row.
- Reorderable rows: each grip is a button named `Reorder <row name>, position <n> of <total>` and described by a visually hidden hint (`Drag, or press Arrow Up or Arrow Down to move.`, or the lock reason). Arrow Up / Arrow Down / Home / End move the row and keep focus on its grip; `Esc` cancels a drag. The page's one live region (`useAnnouncer`) announces `Moved <name> to position <n> of <total>.` (keyboard) or `Dropped …` (pointer); the table renders no status region of its own. Dragging is never the only way to reorder (WCAG 2.5.7).
- Movable columns: each grip is a button named `Move <column>` and described by a visually hidden hint (`Drag, or press Arrow Left or Arrow Right to move.`). `Arrow Left` / `Arrow Right` move the column one place toward the inline start / inline end, `Home` / `End` to the first / last place of its run, and focus stays on the grip; `Esc` cancels a drag. The page's polite live region (`useAnnouncer`) announces `Moved <column> to position <n> of <total>.` after a keyboard move or a drop, and `Move cancelled.` after a cancelled drag. Dragging is never the only way to move a column (WCAG 2.5.7), and the app's own column controls can reorder `columns` as well.
- Tree rows follow the APG treegrid row-focus pattern: `Tab` enters the grid on one row (the last one focused, else the first); `Arrow Down` / `Arrow Up` move between visible rows; `Home` / `End` go to the first / last row; `Arrow Right` (inline end, mirrored in RTL) opens a closed row or moves to the first child of an open one; `Arrow Left` closes an open row or moves to the parent; `Enter` toggles the row; `Space` toggles its selection when `selectable` allows it. Interactive content inside the row (checkbox, menus) stays reachable with `Tab`. The pointer toggle is `aria-hidden` (the row's `aria-expanded` is the accessible state), and when a row collapses while one of its descendants holds focus, focus moves to that row.
- Stacked layout: the select-all is a visible checkbox with a `<label>`, not a screen-reader-only header cell (WCAG 2.5.3, label in name).
- Row checkboxes are named after the row: `table.selectRow` (`Select row {row}`) filled with the principal column's value, else the row key.
- Announcements: a new sort direction is spoken through `useAnnouncer` (`tableSortButton.ascending` / `descending`, Sorted ascending / Sorted descending), and a cleared sort as `tableSortButton.cleared` (Sort cleared); a change in the number of selected rows is spoken as `table.selectedCount` ({count} row selected / {count} rows selected); a page or rows-per-page change in `DataTablePagination` speaks the new range through its `Pagination` (`pagination.info`). The table renders no live region of its own.
- Cut-off text: hovering a `truncate` (or `line-clamp-2`) element inside a body or header cell opens a tooltip (`role="tooltip"`, testid `<testid>__truncated__panel`, wired to the text with `aria-describedby`) with its full text after 200 ms, only when the text is cut off; a value that fits shows nothing, and an element inside a preset's own enabled tooltip (`TableCellLink`'s "Open …") is left to it. One shared tooltip per table, loaded on the first hover of cut-off text. Touch reads the full value on the record's page or with `wrap-lines`. The consumer adds no `title` or `Tooltip` for the same text (WCAG 1.4.13: dismissible with `Esc`, hoverable, persistent).

## Right-to-left

- Icons: the tree chevron mirrors (it points to the inline end when closed); the sort glyph, the reorder grip and the column grip do not mirror.
- Keyboard: tree rows read `Arrow Right` / `Arrow Left` as inline end / inline start (`logicalArrowKey`), so `Arrow Left` opens a row under `rtl`; reorder keys are vertical and do not change; the column grip reads `Arrow Left` / `Arrow Right` as inline start / inline end, so `Arrow Left` moves a column toward the right under `rtl`. A column drag works in screen coordinates, so it follows the pointer in both directions.
- User data: a plain cell keeps `dir="auto"` on its text and aligns it with `text-align: match-parent` (with the `-webkit-` form for Chromium and WebKit), so an English value on a right-to-left page sits on the same edge as its header and, when cut, truncates at the end of the value, not its beginning; an end-aligned column keeps its values on the end edge. Cells render the app's content; `TableCellId` wraps identifiers in `dir="ltr"`, and `TableCellTime` gives its relative time `dir="auto"`, so `2 weeks ago` keeps its order on a right-to-left page.

## Responsive

- Container queries: the root is `@container/table`; below `@md` of the table the `toolbar` slot moves under the title. With `stackable`, below `--container-lg` of the table each row becomes a card, by CSS alone (no measured switch).
- Narrow (≤ 640 px or a narrow container): the grid keeps its columns and scrolls sideways (a console list on a phone), with the scroll cue on the edge that hides columns; `stackable` opts a short list into cards.
- Touch: sort buttons, checkboxes, grips and row action buttons are at least 40 × 40 px; the sort glyph is always shown. The column grip is hidden on a coarse pointer and in the stacked layout: a column drag is a mouse gesture, and a touch screen reorders columns through the app's column controls.
- Reflow: a data table is the WCAG 1.4.10 exception for two-dimensional content: the viewport scrolls horizontally inside the table, never the page.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `table.selectAll` | `Select all rows` | — |
| `table.selectRow` | `Select row {row}` | — |
| `table.emptyTitle` | `No data yet` | `empty` slot |
| `table.emptyDescription` | `Rows appear here once there is data to show.` | `empty` slot |
| `table.retry` | `Try again` | `error` slot |
| `table.noMatch` | `No matching rows` | `empty` slot |
| `table.noMatchDescription` | `No rows match the search or filters. Clear them to see every row.` | `empty` slot |
| `table.clearFilters` | `Clear filters` | `empty` slot |
| `table.errorTitle` | `Could not load the data` | `error` slot |
| `table.selectedCount` | `{count} row selected` / `{count} rows selected` | — |
| `tableSortButton.cleared` | `Sort cleared` | — |
| `dataTable.reorderColumn` / `reorderHandle` / `reorderHint` / `reorderLocked` / `reorderMoved` / `reorderDropped` / `reorderCancelled` | `Order`, the grip name, the hint, the lock reason and the move announcements | — |
| `dataTable.columnMoved` / `columnMoveCancelled` | `Moved {name} to position {position} of {total}.` · `Move cancelled.` | — |
| `dataTable.loadMore` / `dataTable.loadingMore` / `dataTable.noMoreRows` | `Load more` · `Loading more rows` · `No more rows` | — |

- The strings come from the locale catalog through `useTranslate` (`table` and `dataTable` groups) with the locale of the nearest `ConfigProvider`; the footer `Pagination` and the toolbar parts carry their own keys.
- Formatting: none in the root; cell values render as the app formats them (`TableCellTime` formats dates with `Intl.DateTimeFormat` / `Intl.RelativeTimeFormat`).

## Examples

28 examples: Default, Densities, Loading, Loading row count, Empty, No match, Error, Selected row, Fixed layout with column sizes, Column width floors, Column lines, Sticky column, Stacked rows, With checkboxes, Resizable columns, Movable columns, Reorderable rows, Reorderable frozen, Tree rows, Virtual rows, Infinite loading, Live tail, Refresh, Export, Serializable state, With collection, Property filter, Filter menu. Each one with its summary and code: [data-table/examples.md](data-table/examples.md).
