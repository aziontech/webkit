---
name: data-table
category: data
structure: monolithic
status: implemented
spec_version: 37
template: 2
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=2053-7649
  node_id: 2053:7649
checksum: 3ab64e0de764db78a5c83f9a8d1cf4bb8efe12557caa26c289de5eb7b30535a5
created: 2026-11-15
last_updated: 2027-01-01
---

# DataTable — Component Spec

## Purpose

The data-driven table: pass `data` + `columns` and it renders the header, rows, selection, sorting and empty / loading / error states through the [`table`](table.md) parts. Those are `Table.Header`, `Table.Row`, `Table.HeadCell` and `Table.Cell`, so its markup, tokens and accessibility are Table's, and the headless **`@tanstack/vue-table`** engine lives here and only here (a hand-composed `Table` never loads it); a top **toolbar band** (`title` / `toolbar` / `filters` slots) sits above the scroll viewport for a title, the context-aware `Table.*` toolbar parts (search, filter, export, refresh, live) and removable filter chips; the `toolbar` and `filters` slots are scoped with the TanStack `table` instance so the consumer can drive filtering, global search and column visibility through the table's own methods. Optional features are **companion parts** that read the table's context (`compound-api.md`, CODE_QUALITY 3.4): `DataTablePagination` in the `pagination` slot pages the rows and hands its [`Pagination`](pagination.md) bar to the band under the viewport, `DataTableLoadMore` in the `load-more` slot asks for the next rows, `DataTableSkeleton` in the `loading` slot sets the row count of a first load, and the toolbar parts own the search text, the structured filters, the live tail and the export rows. A root-only table loads none of them.

Part: [DataTable: engine, types and collections](data-table/engine.md), the table engine, the toolbar and imperative API, the exported types, `useCollection`, the cell presets and row reordering. Open it when you change what drives the table.

## When to use

- Records with shared columns that people scan, compare, sort, select or act on: console resource lists, logs, usage breakdowns.
- A toolbar for search, structured filters, column visibility, CSV export or refresh.
- Server paging, sorting or filtering: `manual-sorting`, `manual-filtering` and a `manual` `DataTablePagination` emit the state instead of slicing locally.
- Thousands of rows (`virtual`), tree rows (`get-sub-rows`), reorderable rows, infinite loading or a live tail.

## When NOT to use

- A small static table, or cells the column model cannot lay out: compose `table` (no engine in the bundle).
- Every other case [Table](table.md#when-not-to-use) sends to another component.
- Docs Markdown or site page JSON: DataTable is app-only, since its engine drives app state; use what [Table](table.md#usage) names.

## Related

- `table`: the parts DataTable renders through, plus the toolbar parts and cell presets for its slots.
- `pagination`: the strip `DataTablePagination` wires under the viewport.
- `empty-state`: the default `empty` slot; override it for resource copy and actions.
- `data-grid`: cells edited in place.
- `listing-table-section`: a marketing preview, composed from `table`.
- `item`: rows without columns.
- `filter-menu`: the default console list filter, which `TableFilter` hosts: known values per field (status, region, owner) as chips.
- `property-filter`: typed queries with operators (Status = Active, Requests > 100) or kept free text; `TableFilter type="property"` wires it (AND only).
- `collection-preferences`: every "how this list looks" setting goes through it (page size, visible and ordered columns, density, wrap); with no `columns`, in the toolbar, it edits this table's.

## Best practices

- Customize cells with `cell-<columnId>` / `header-<columnId>` slots, never hand-composed rows; key rows by a stable `row-key` (default `'id'`), which selection and `v-model:selected-keys` use.
- Type `data` (`ref<Domain[]>([])` or a literal), never the slot scope (no annotation or `row as Domain` cast): `#cell-name="{ row, value }"` then types `row` as `Domain` and `value` as `Domain['name']`; keep a column's `id` equal to its `accessorKey`, or leave it out.
- Columns: row actions `type: 'action'` (pinned to the trailing edge); chip or short-token columns `minWidth`, not `width`; numbers `align: 'end'`, no `grow`; text columns get the spare width.
- Set `narrow: false` on a column the principal's phone summary line repeats (a status under the name): narrow, the table shows only the principal and actions, never a clipped sliver, and the principal drops its half-width cap when every later column is `narrow: false` or actions.
- `TableCellTime` dates come from your data, as on [Table](table.md#do).
- Loading is `loading`, never a spinner in the table's place. A first load of a few rows: `<DataTableSkeleton :rows="3" />` in the `loading` slot and `data` empty, never placeholder records.
- A console list keeps its grid on a phone and scrolls sideways (default); `stackable` is only for a short list read one record at a time on a narrow, phone-first surface (a marketing listing, a side-panel summary), never a resource index, a log or a list compared across columns. Stacked long text takes `stackedLabel: 'above'`, or `'hidden'` when it needs no name.
- `TableSearch`, `TableFilter`, `CollectionPreferences`, `TableExportButton` and `TableRefreshButton` go in the `toolbar` slot unwired (they read its context), each from its own entry, never the `table` compound.

## Usage

The `toolbar` and `filters` slots also get the TanStack `table`:

```vue
<script setup>
  import DataTable from '@aziontech/ui/data-table'
  import TableSearch from '@aziontech/ui/table-search'
  import Chip from '@aziontech/ui/chip'

  const data = [{ id: '1', name: 'acme-prod' }]
  const columns = [{ accessorKey: 'name', header: 'Name', sortable: true, principal: true }]
</script>

<template>
  <DataTable :data="data" :columns="columns" sortable @row-click="(event, row) => console.log(row)">
    <template #toolbar><TableSearch placeholder="Search" /></template>
    <template #filters="{ table }">
      <Chip v-if="table.atoms.globalFilter.get()" :label="table.atoms.globalFilter.get()" removable @remove="table.setGlobalFilter('')" />
    </template>
  </DataTable>
</template>
```

Full code: `default.vue` (`v-model:sorting`, `cell-<id>` slot, row actions, `DataTablePagination`), `with-checkboxes.vue` (`v-model:selected-keys`), `sticky-column.vue` (`frozen: 'start'`), `virtual-rows.vue` (`max-height`), `filter-menu.vue` (`title` slot, `TableFilter`, `FilterMenu.ChipGroup`, `CollectionPreferences`), `property-filter.vue` (`TableFilter type="property"`), `export.vue`, `refresh.vue` (`@refresh`), `serializable-state.vue`. A template ref drives `clearFilters()`, `exportCsv()`, `getSnapshot()` / `setSnapshot(snapshot)`; the app, never the component, persists the snapshot (URL, localStorage). For your own query language (e.g. AQL), bind `PropertyFilter` in `query` mode.

## Sub-components

<!-- DataTable is one root. The parts below are companion parts (`contributing/rules/compound-api.md`):
     each lives in the component folder, reads the DataTable context, has its own flat export and is
     imported on its own; there is no compound index to attach them to. -->

Part: [DataTable: companion parts](data-table/companion-parts.md), pagination, load more, empty and skeleton with their props, events and behaviour. Open it when you change one of them.

## Props

| Prop | Type | Default | Required | JSDoc |
| --- | --- | --- | --- | --- |
| `maxHeight` | `string` | `''` | false | Max height (CSS length). The viewport scrolls dynamically: horizontal scroll appears automatically when columns overflow the width; vertical scroll appears only when `maxHeight` is set smaller than the content (under the sticky header). |
| `bordered` | `boolean` | `false` | false | Draw the outer card border around the table. Off by default (the table is typically framed by a surrounding surface); set `bordered` / `:bordered="…"` to draw the `var(--border-default)` outline. The internal row dividers are unaffected. |
| `columns` | `TableColumn[]` | `[]` | false | column definitions (`{ id?, accessorKey?, header?, label?, sortable?, grow?, principal?, frozen?, width?, minWidth?, align?, type?, resizable?, movable?, divided?, hideable?, narrow?, stackedLabel?, orderable? }`; **`movable`** (default `false`) draws a grip in the column's header that drags the column, or moves it with the arrow keys, to a new place among its neighbours (see `column-move`; frozen and `action` columns never move, and nothing moves in the stacked layout); **`divided`** (default `false`) draws a line on the column's end edge, in its header and every row (`Table.HeadCell divided`, `Table.Cell divided`): while any column sets it the selection and row-grip cells draw the line too, the last cell of a row never does, and the stacked layout draws none; `width` (px) sets the column's **preferred** pixel width, not a rigid one: like every width in the table it gives way, down to the column's floor, when the box is narrower than the row (a column that must never narrow sets `minWidth` to the same value); a frozen column keeps its `width` exactly, because the sticky offsets are summed from it (a frozen column that precedes another frozen column on the same edge needs one); **`minWidth`** (px) sets a **floor** instead: the table measures the column's own content — its header, including the sort affordance, and every rendered body cell — and uses that width as the column's **preferred** width, as **one** width applied to the header and every body cell (a per-cell `min-width` would let each row size to its own content and drift the header away from the body). When the table's box is narrower than the preferred widths, the column shrinks toward its floor (the larger of `minWidth` and its header label, never more than its content) and its text truncates; content never widens the table. The table is exactly as wide as its box while the floors fit, and scrolls sideways at the sum of the floors, never at the width of the content or of a chosen width, when they do not (**no scroll without need**). When the box is narrower than the preferred widths, the measured columns and the columns that share a drag give way first; a width the person dragged or saved gives way after them, down to its own floor. The measured width tracks the **rendered page**, so a column can change width when paging or sorting brings longer content into view; Until the first measurement (and while loading placeholders draw) the column holds its floor, so a loading table on a phone shows the same columns it shows once loaded. `width` wins when both are set, and a user resize wins over both. When no column can grow (every column has a `width` or a `minWidth`, and none was resized), the measured columns grow from their preferred width by their `grow` weight, so the last column always ends at the table's edge and the row never leaves space after it. **A short value never takes the spare width.** A column that is not principal, declares a `minWidth` (or `align: 'end'`, which makes a number column a short value whose floor is its header label) and declares no `grow` or `width` stays at its measured content width: beside a flexible column, when every column is measured, when the columns after a drag share the row, and when every column has a chosen width, the spare width goes to the principal, long-text and `grow` columns (their weight is multiplied by 1000 against the short values' 1, so a short value gains well under a pixel while they can grow). A short value grows only when no other column in that layout can: the others are hidden, or the principal column reached its cap of half the table, so the row still fills. a `grow` column without `width` keeps a shared fixed basis so the header and body stay aligned and the cell never wraps. A column with no `grow` defaults to weight `1`, and the **principal** column to one step more than the largest `grow` of the other columns (`2`, or `3` when another column sets `grow: 2` or more), so the principal column always takes the largest share of the spare width and the columns fill the available space in proportion to their weights; a `grow` the principal column declares is kept. The principal column is the one flagged `principal: true`, or — when none is flagged — the first non-action column. A `type: 'action'` column is automatically pinned to the trailing (right) edge — staying reachable while the rest scrolls horizontally — and is never resizable. **Every column is resizable by default**: its header carries a live mouse/touch drag-to-resize handle (native pointer events; the `@tanstack/vue-table` exception covers sorting/pagination/selection/visibility, not sizing); **`resizable: false`** opts a column out. **A drag never pushes a column out of the table's box.** When a drag starts, the dragged column and every column before it keep their current rendered width (rounded down), so the divider stays under the pointer; the columns after it that no drag has sized **share the rest of the row** from their current width. Widening the dragged column narrows them, each down to its floor (the larger of `minWidth` and its header label); once they all sit at their floors the divider **stops**: in a table that fits its box, a drag never adds horizontal scroll, and the columns at the end of the row never move out of view. Narrowing the dragged column lets them grow, so the row never leaves space after the last column. A column sized by an earlier drag keeps its width during the drag and gives up none; while a drag is in progress no chosen width shrinks, and when it ends the columns that shared the row keep the width they were drawn at, so nothing moves on release. A table that already scrolls sideways (its floors are wider than its box, as on a phone) is the one case where a drag widens the row. The room a drag has is the sum of the following columns' spare width, so a table whose `minWidth`s nearly fill its box can barely be widened: a block or a screen keeps the sum of its floors well under the box the table usually sits in (see the `azion-ui-tables` skill). The drag floor is the column's own content width (header label + visible body cells), so a column never shrinks past its content. Frozen and action columns never resize. When a drag that moved ends, the table emits `column-resize` with that column's id and new width; a click on the handle that does not move emits nothing. To keep the width, the app saves it and passes it back as the column's `width`; only the dragged columns get one, so the others stay flexible and the table still fills a wider screen. **The row always fills the table.** When every unfrozen column has a chosen width (declared, saved or dragged) and none is being resized, the columns share the space left in the row in proportion to their widths, so a table with few columns never leaves an empty strip after the last column, on any screen width. When the dragged column has no column after it that can give or take width (the last column, or every following column was sized by a drag), the table's end edge cannot follow the pointer without leaving a gap, so while the table fits its box the head cell of the last column (the last one that is not frozen or an action column, marked `data-row-end`) draws no resize handle, and that column is resized from its start divider, the handle of the column before it, which follows the pointer. In a table that scrolls the handle is back and widens or narrows the row. When every column after the dragged one has a chosen width (a drag or a declared `width`), those widths give way for this drag, so a divider is never stuck. A `width` narrower than the column's header label (sort affordance included) draws at the label's width, so a stale or mistaken width never clips the header or collapses the column; a frozen column keeps its width, because the sticky offsets are summed from it. `useCollection` also drops a saved width narrower than the column's `minWidth`, or one that is not a positive number, so the column falls back to its measured width. `useCollection` does this by default (its stored preferences). **`label`** names the column in `CollectionPreferences` when `header` is not a string; **`hideable: false`** lists the column locked in `CollectionPreferences`; **`orderable: true`** opts the column into `columnOrder`. **`narrow: false`** drops the column (its header, its cells and its loading placeholders) while the table's own box is narrower than `var(--container-sm)`, for a column whose value the principal cell already repeats there in a phone summary line; the column comes back in a wider box. It applies to a stacked card too: below `var(--container-sm)` the column's label and value line is dropped from each stacked row. **`stackedLabel`** (`'leading'`, the default, `'above'` or `'hidden'`) places the column's label in a stacked row: beside the value, on its own line above a full-width value, or not drawn, for a value that reads without it (a type, a description). It changes nothing in the grid. While `loading`, the principal column's placeholder adds one summary line per `narrow: false` column (two at most, `__loading-summary`) below `var(--container-sm)`, so the loading rows are as tall as the loaded phone rows whose principal cell carries that summary. |
| `rowKey` | `string` | `'id'` | false | Field used as the stable row id (for selection). |
| `sortable` | `boolean` | `false` | false | Sorts every column on header click; a column's own `sortable` overrides. |
| `selectable` | `boolean` | `false` | false | Adds a leading selection-checkbox column. |
| `rowSelectable` | `(row: TRow) => boolean` | `undefined` | false | decides per row whether it can be selected (`(row) => row.type === 'file'`). A row it rejects draws no checkbox, ignores row clicks and stays out of Select all. |
| `selectOnRowClick` | `boolean` | `false` | false | clicking a row toggles its selection (requires `selectable`); interactive cells still own their own click. |
| `manualSorting` | `boolean` | `false` | false | Server-side sorting: emit events, do not sort locally. |
| `manualFiltering` | `boolean` | `false` | false | Server-side filtering: emit events, do not filter locally. |
| `loading` | `boolean` | `false` | false | render skeleton rows in the body (aligned to the visible columns) and set `aria-busy`; `TableRefreshButton` disables/spins while true. Precedence: `loading` → skeleton, else rows, else `empty`. |
| `error` | `string` | `''` | false | message of a failed load, shown in place of the rows as a danger `EmptyState` (`severity="danger"`, announced as an alert, `table.errorTitle` with the message as its description, and a Try again button that emits `refresh` when the app listens to it); the `error` slot replaces it. `loading` wins over it. Empty shows the rows. |
| `stackable` | `boolean` | `false` | false | opt in to stacked rows. When the table's own box is narrower than `--container-lg`, each row renders as label and value lines instead of the horizontally scrolling grid. Off by default: a console list scrolls sideways on a phone. |
| `wrapLines` | `boolean` | `false` | false | cell text wraps onto several lines instead of truncating. |
| `striped` | `boolean` | `false` | false | every other body row is shaded: the overlay surface in light, the raised surface in dark. |
| `density` | `'comfortable' \| 'compact'` | `'comfortable'` | false | Density of the table: `compact` shrinks the header row (through `Table.Header`'s `density`) and the body rows to 36px, the cells with 4px of block padding; `comfortable` is 48px. A saved `CollectionPreferences` density sets both. |
| `virtual` | `boolean` | `false` | false | render only the rows in view, for thousands of rows. The viewport scrolls vertically within `maxHeight` (40rem when empty). Ignored in the stacked layout. |
| `reorderable` | `boolean` | `false` | false | a leading grip column lets people drag rows, or move the focused grip's row with Arrow Up, Arrow Down, Home and End, into a new order. Emits `update:data` (bind `v-model:data`) and `reorder`; locked while a sort is applied. |
| `rowReorderable` | `(row: TRow) => boolean` | `undefined` | false | With `reorderable`: decides per row whether it can move (`(row) => !row.locked`). A rejected row keeps its place: its grip is disabled, and no row is dropped onto it or moved past it with the keys. |
| `getSubRows` | `(row: TRow) => TRow[] \| undefined` | `undefined` | false | tree rows. Returns a row's children (`(row) => row.children`); a row with children gets an expand toggle in the principal column, its children render under it indented one step (`--spacing-md`) per level, and the grid element takes `role="treegrid"`. Sorting and filtering keep each child under its parent; selection is per row (selecting a parent does not select its children). `reorderable` is ignored in tree mode. |

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:data` | `TRow[]` | `[]` | `update:data` | Row records, usually one-way `:data`; `v-model:data` keeps the order `reorderable` writes back. |
| `v-model:sorting` | `SortingState` | `undefined` | `update:sorting` | TanStack type; uncontrolled it starts unsorted; `setSnapshot()` writes it too. |
| `v-model:selected-keys` | `string[]` | `undefined` | `update:selectedKeys` | Keys of the selected rows, from `rowKey` (as DataGrid, Tree, CardList). |
| `v-model:column-visibility` | `ColumnVisibilityState` | `undefined` | `update:columnVisibility` | TanStack type. |
| `v-model:open-keys` | `string[]` | `undefined` | `update:openKeys` | Tree rows: keys of the open rows (as Tree, SidebarMenu); uncontrolled it starts collapsed; written after a pointer or keyboard toggle. |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `row-click` | `(event: MouseEvent \| KeyboardEvent, row: TRow)` | Fires when a rendered row is clicked, or when `Enter` is pressed on a focused row (keyboard rows, below). `event` is the click or the key press; `row` is the record. |
| `row-remove` | `(event: KeyboardEvent, row: TRow)` | `Delete` (or `Backspace`, which a Mac keyboard's delete key sends) was pressed on a focused row. The table removes nothing: the app asks first (a `ConfirmDialog`) and then drops the record from `data`. |
| `filter-apply` | `(event: Event, filters: TableAppliedFilter[])` | `TableFilter` committed a pick or a token — the explicit re-query signal for `manualFiltering`. |
| `filter-remove` | `(event: Event, filter: TableAppliedFilter)` | One applied filter was removed (a `FilterMenu.ChipGroup` chip). |
| `refresh` | `(event: Event)` | Refresh requested; the app refetches. `event` is the click of `TableRefreshButton`, or `new Event('refresh')` when `reload()` is called, or the click of the Try again button of the default failed state when the app listens to `refresh` and not to `retry`. |
| `retry` | `(event: MouseEvent)` | Try again in the default failed state was pressed (`CODE_QUALITY.md` § 3.7). Try again shows when the app listens to `retry` or `refresh`; with a `retry` listener the click emits `retry` only. |
| `export` | `(event: Event, rows: TRow[])` | Export requested with the resolved rows; `event` is the click of `TableExportButton`, or `new Event('export')` when `exportCsv()` is called; a consumer may handle it server-side (otherwise the built-in CSV util downloads). |
| `reorder` | `(event: MouseEvent \| KeyboardEvent, payload: { from: number; to: number; row: TRow })` | `reorderable`: a row moved from index `from` to index `to` of `data`. |
| `column-resize` | `(event: MouseEvent \| TouchEvent \| KeyboardEvent, column: { id: string; width: number })` | A drag of a column's resize handle ended after moving, or a step was picked in its menu; `column` is the column id and its new width in px. The table keeps the width for the session, until the column's `width` changes to another value or is taken away (Reset columns); to keep it across reloads save it and pass it back as the column's `width` (`useCollection` does, under `preferences.storageKey`). |
| `column-move` | `(event: MouseEvent \| KeyboardEvent, column: { id: string; from: number; to: number; order: string[] })` | A `movable` column was dropped in a new place, or moved with the keyboard or its grip's menu. `id` is the column, `from` and `to` its positions among the visible columns before and after, and `order` every column id in the new order. The table keeps the order for the session, until `columns` arrives with another set or order of ids; to keep it across reloads save `order` and pass `columns` back in it (`useCollection` does, through its preferences). |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `caption` | — | caption content (wrapped in TableCaption), fixed above the scroll viewport. |
| `title` | — | Title text shown at the start of the toolbar band, fixed above the scroll viewport. |
| `toolbar` | `{ table, selectedRows, selectedCount, clearSelection, loading }` | Action band (search, filter, refresh, export, column preferences) above the scroll viewport, end-aligned beside the title. `table` is the TanStack instance; `selectedRows` / `selectedCount` / `clearSelection` expose the selection for bulk-action toolbars, and `loading` mirrors the prop. |
| `filters` | `{ table, selectedRows, selectedCount, clearSelection, loading }` | Active-filter chips row below the toolbar; same scope as `toolbar`. |
| `empty` | — | shown when there are no rows. Defaults to `DataTableEmpty` (the no-data block, or while a search or filter is active the no-match block with Clear filters); place `<DataTableEmpty empty-title="…" no-match="…" />` here to change their text; any other content owns both cases. |
| `loading` | — | skeleton rows in the body while `loading` is true, under the header row. Defaults to `DataTableSkeleton` (the page size capped at 10 on a first load); place `<DataTableSkeleton :rows="3" />` here to set the count of a first load. |
| `error` | `{ message: string }` | shown in place of the rows while `error` is set; `message` is the `error` prop. Defaults to a small danger `EmptyState` (`role="alert"`) with `table.errorTitle`, the message and, when the app listens to `refresh`, a Try again button. |
| `load-more` | — | content after the last row that scrolls with the rows, inside the viewport: `DataTableLoadMore`. |
| `pagination` | — | `DataTablePagination`. Rendered before the toolbar and the rows and draws nothing in place; the part registers with the table so the first render, server included, is already paged, and the root draws its bar under the viewport. |
| `footer` | — | band below the scroll viewport and the pagination bar, outside the `table` element: any closing content (a summary line, a note). |

Per-column slots are name-computed at runtime, one per column id, so they are typed as template-literal keys rather than enumerable `defineSlots` rows: `cell-<columnId>` (scope `TableCellSlotProps`: `{ row, value }`) renders custom body-cell content; `header-<columnId>` (scope `TableHeaderSlotProps`: `{ column }`, the TanStack column) renders custom header content.

**Row typing.** The root is a generic component (`generic="TRow extends object = Record<string, unknown>"`): `TRow` is inferred from `data`, so a typed list (`ref<Domain[]>`, a literal array, `useCollection<Domain>().tableProps`) types every row the table hands back, `row` in the cell slots, `selectedRows` in the toolbar scope, the `row-click` / `row-remove` / `export` / `update:data` / `reorder` payloads and the `rowSelectable` / `rowReorderable` / `getSubRows` callbacks. A cell slot whose column id is a field of the row gets that field's type as `value` (`#cell-name="{ value }"` is a `string` when `name: string`); any other id (`actions`) gets `value: unknown`. Interfaces work (the constraint is `object`, not an index signature). The slot-scope types (`TableCellSlotProps`, `TableHeaderSlotProps`, `TableToolbarSlotProps`, `TableCellSlots`, `TableHeaderSlots`) and `TableColumn` are exported from `@aziontech/ui/data-table`.

**Imperative API (via `defineExpose`).** The root also exposes `reload()`, `clearFilters()`, `exportCsv(options?)`, `getSnapshot()`, and `setSnapshot(partial)` on its instance, so controls or app logic rendered outside the root can drive the table through a template ref (`t.clearFilters()` on `<DataTable ref="t" />`). Mutating methods are no-ops while `loading`. `reload()` emits `refresh`: the table is data-agnostic, so the app performs the refetch. `exportCsv({ filename?, scope?, rows? })` returns a promise; `rows` exports exactly those records, otherwise `scope` (`filtered` by default) picks them: `filtered` in the table's sort order, child rows included (a tree's children follow their parent), `all` every record in data order with child rows, `page` the rows of the page shown, (`TableExportButton` passes the rows of its `rows` callback). Columns are the visible, ordered, non-action ones, and each value is read by the column's `accessorKey` (its id when there is none). Formula-leading values are neutralised: a text value a spreadsheet would run as a formula (it starts with `=`, `+`, `-`, `@`, a tab or a carriage return and is not a plain number) is written quoted behind a leading `'`, so it opens as text (CSV injection); numbers stay numbers. The file starts with a UTF-8 byte order mark, so Excel reads accented and CJK names. `getSnapshot()` returns a deep-cloned `TableStateSnapshot`; `setSnapshot(partial)` writes `sorting` and `columnVisibility` through their models and the page, page size, column order, search text and filters into the table state the parts read (it does not call TanStack's `setState`). The raw TanStack instance is intentionally not on the ref: reach it through the `toolbar`/`filters` slot scope when needed. `TableFilter` / `FilterMenu.ChipGroup` / `CollectionPreferences` / `TableExportButton` / `TableRefreshButton` read this same state through the injected context, so they need no wiring. Type the template ref with the exported `TableExposed<Row>` (`const t = ref<TableExposed<Domain> | null>(null)`): the root is generic over its row, so `InstanceType<typeof DataTable>` does not apply, and `exportCsv({ rows })` takes that row type.

## States

Part: [DataTable: states](data-table/states.md), every state, with its data attributes, geometry and markup. Open it when you change how the table looks or reacts.

## Motion & Animations

| Trigger | Animation / Transition | Token | Reduced-motion fallback |
| --- | --- | --- | --- |
| row hover / selected | `transition-colors duration-moderate-01 ease-productive-entrance` | inline | `motion-reduce:transition-none` |
| sortable header hover | `transition-colors duration-moderate-01 ease-out` | inline | `motion-reduce:transition-none` |
| column move (`movable`): the passed columns and the drop outline slide, and the dropped column settles | `transition-transform duration-moderate-01 ease-productive-entrance` | inline | `motion-reduce:transition-none` |
| data body enter (rows arriving after a load or reload; rows present at the first render, the server HTML included, show at once) | `transition duration-moderate-02 ease-productive-entrance` — enter `opacity-0 translate-y-2` → `opacity-100 translate-y-0` | inline | `motion-reduce:transition-none` |
| row drag (`reorderable`) | `transition-opacity duration-fast-02 ease-productive-entrance` | `duration-fast-02`, `ease-productive-entrance` | `motion-reduce:transition-none` |

`TableFilter` and `CollectionPreferences` animate through the overlays they compose (owned by their specs).

## Tokens

| Region | Token (TOKENS.md) |
| --- | --- |
| header typography | `.text-label-sm` |
| toolbar title typography | `.text-label-md` |
| body cell typography | `.text-label-md` |
| secondary / description typography | `.text-label-sm` |
| surface | `var(--bg-surface)` |
| outer border (card edge) | `var(--border-default)` |
| outer border width | `var(--border-width-default)` |
| frozen column surface / edge fade (follow the row via `--table-row-bg`) | `var(--bg-surface)` · `var(--bg-canvas)` · `var(--bg-selected)` |
| frozen column edge fade (dissolves scrolling content) | `var(--bg-surface)` |
| viewport scroll cue (edge fade over the hidden inline edge) | `var(--bg-surface)` |
| row hover | `var(--bg-canvas)` |
| row selected | `var(--bg-selected)` |
| text | `var(--text-default)` |
| text muted (header / description) | `var(--text-muted)` |
| divider | `var(--border-default)` |
| divider width | `var(--border-width-default)` |
| cell padding x | `var(--spacing-sm)` |
| gap | `var(--spacing-xs)` |
| shape (cells / surface) | `var(--shape-control)` |
| shape (sort button) | `var(--shape-button)` |
| ring | `var(--ring-color)` |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| --- | --- | --- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

Part: [DataTable: accessibility](data-table/accessibility.md), the keyboard map, the ARIA markup, focus and touch targets. Open it when you change markup or interaction.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `table.selectAll` / `selectRow` / `selectedCount` | `Select all rows` · `Select row {row}` · `{count} row selected` / `{count} rows selected` | — |
| `table.emptyTitle` / `emptyDescription` | `No data yet` · `Rows appear here once there is data to show.` | `empty` slot |
| `table.noMatch` / `noMatchDescription` / `clearFilters` | `No matching rows` · `No rows match the search or filters. Clear them to see every row.` · `Clear filters` | `empty` slot |
| `table.errorTitle` / `retry` | `Could not load the data` · `Try again` | `error` slot |
| `tableSortButton.ascending` / `descending` / `cleared` | `Sorted ascending` · `Sorted descending` · `Sort cleared` | — |
| `dataTable.reorderColumn` / `reorderHandle` / `reorderHint` / `reorderLocked` / `reorderMoved` / `reorderDropped` / `reorderCancelled` | `Order`; the grip texts under Accessibility | — |
| `dataTable.columnMoved` / `columnMoveCancelled` | `Moved {name} to position {position} of {total}.` · `Move cancelled.` | — |
| `dataTable.loadMore` / `loadingMore` / `noMoreRows` | `Load more` · `Loading more rows` · `No more rows` | — |

- Strings: `useTranslate` (`table`, `dataTable` groups) in the nearest `ConfigProvider` locale; the footer `Pagination` and toolbar parts carry their own keys. The root formats nothing: cells render as the app formats them, `TableCellTime` as on [Table](table.md#internationalization).

## Right-to-left

- Layout: logical utilities only (`start-` / `end-`, `ps-` / `pe-`, `text-start`); frozen columns pin to the inline start and end edges, so `frozen: 'start'` pins to the right under `dir="rtl"`, and the edge fades follow. Sticky offsets of stacked frozen columns are written as `inset-inline-start` / `inset-inline-end`, so two end columns keep their places in both directions; the viewport scroll cue sits on the inline edges too.
- Icons: the tree chevron mirrors (pointing to the inline end when closed); the sort glyph and the reorder and column grips do not.
- Keyboard: tree and column-grip arrows are logical (`logicalArrowKey`), so under `rtl` `Arrow Left` opens a row and moves a column right; reorder keys are vertical; a column drag follows the pointer.
- User data: a plain cell's text keeps `dir="auto"` and `text-align: match-parent` (plus `-webkit-`), so an English value on a right-to-left page sits on its header's edge and truncates at its end; end-aligned columns keep the end edge. Presets' `dir` as on [Table](table.md#right-to-left).

## Responsive

- Container queries, narrow and reflow as on [Table](table.md#responsive); with `stackable`, below the table's `--container-lg` each row becomes a card by CSS alone.
- Touch: sort, checkbox, grip and row buttons are at least 24 px with a mouse and 44 px on touch; the sort glyph is always shown, as on [Table](table.md#states). The column grip hides on a coarse pointer and when stacked (a column drag is a mouse gesture).
- Overscroll: as on Table.

## Performance

- Bundle budget: the `data-table` entry in `.size-limit.json` (the engine, selection, virtual rows and CSV export; `DataTablePagination`, `DataTableLoadMore`, `DataTableEmpty` and `DataTableSkeleton` carry their own entries and stay out of a root-only table); a hand-composed `Table` does not include any of it.
- Runtime budget: the `table-*` scenarios of `perf-budgets.json` (1k and 10k rows, virtual and lazy paths).
- Heavy parts: `@tanstack/vue-table` (pure logic, no markup); rows window themselves in `virtual` mode, and lists over 200 rows mount in chunks of 50 as they near the viewport. No virtualization library.
- Layout cost: the root is the `table` query container. It lays out as a block (`flow-root`), so a layout elsewhere on the page never restyles the rows; with a viewport height (`maxHeight`, `virtual`) or no rows it is a flex column, which Chromium restyles each time an outer flex box lays it out again. The `footer` slot sits in its own flex column.
- Mount cost: the widths settle with one measure, and the slot content of a cell renders once: new widths, a sort or an equal `columns` array reuse it. Size reads wait for the next frame or the resize tick. Held by `data-table-render-cost.test.ts`.

## Examples

Part: [DataTable: examples](data-table/examples.md), each example and why it exists. Open it when you add or change one.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
