---
title: "Data Table"
description: "The data-driven table: pass `data` + `columns` and it renders the header, rows, selection, sorting and empty / loading / error states through the [`table`](table.md) parts."
import: "@aziontech/ui/data-table"
structure: monolithic
stability: ga
url: https://design.azion.run/components/data-table
md_url: https://design.azion.run/components/data-table.md
json_url: https://design.azion.run/components/data-table.json
---

# Data Table

> The data-driven table: pass `data` + `columns` and it renders the header, rows, selection, sorting and empty / loading / error states through the [`table`](table.md) parts.

- Import: `import DataTable from '@aziontech/ui/data-table'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app
- API as JSON: [data-table.json](data-table.json)

How it works, in full: [data-table/api.md](data-table/api.md#overview).

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Common mistakes](#common-mistakes) · [Related](#related) · [API](#api) · [v-model](#v-model) · [States](#states) · [Accessibility](#accessibility) · [Right-to-left](#right-to-left) · [Responsive](#responsive) · [Internationalization](#internationalization) · [Examples](#examples)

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

## When to use

- Records with shared columns that people scan, compare, sort, select or act on: console resource lists, logs, usage breakdowns.
- A toolbar for search, structured filters, column visibility, CSV export or refresh.
- Server paging, sorting or filtering: `manual-sorting`, `manual-filtering` and a `manual` `DataTablePagination` emit the state instead of slicing locally.
- Thousands of rows (`virtual`), tree rows (`get-sub-rows`), reorderable rows, infinite loading or a live tail.

## When not to use

- A small static table, or cells the column model cannot lay out: compose `table` (no engine in the bundle).
- Every other case [Table](table.md#when-not-to-use) sends to another component.
- Docs Markdown or site page JSON: DataTable is app-only, since its engine drives app state (rule `azion-ui-content-channels`); use what [Table](table.md#usage) names.

## Do

- Customize cells with `cell-<columnId>` / `header-<columnId>` slots, never hand-composed rows; key rows by a stable `row-key` (default `'id'`), which selection and `v-model:selected-keys` use.
- Type `data` (`ref<Domain[]>([])` or a literal), never the slot scope (no annotation or `row as Domain` cast): `#cell-name="{ row, value }"` then types `row` as `Domain` and `value` as `Domain['name']`; keep a column's `id` equal to its `accessorKey`, or leave it out.
- Columns: row actions `type: 'action'` (pinned to the trailing edge); chip or short-token columns `minWidth`, not `width`; numbers `align: 'end'`, no `grow`; text columns get the spare width.
- Set `narrow: false` on a column the principal's phone summary line repeats (a status under the name): narrow, the table shows only the principal and actions, never a clipped sliver, and the principal drops its half-width cap when every later column is `narrow: false` or actions.
- `TableCellTime` dates come from your data, as on [Table](table.md#do).
- Loading is `loading`, never a spinner in the table's place. A first load of a few rows: `<DataTableSkeleton :rows="3" />` in the `loading` slot and `data` empty, never placeholder records.
- A console list keeps its grid on a phone and scrolls sideways (default); `stackable` is only for a short list read one record at a time on a narrow, phone-first surface (a marketing listing, a side-panel summary), never a resource index, a log or a list compared across columns. Stacked long text takes `stackedLabel: 'above'`, or `'hidden'` when it needs no name.
- `TableSearch`, `TableFilter`, `CollectionPreferences`, `TableExportButton` and `TableRefreshButton` go in the `toolbar` slot unwired (they read its context), each from its own entry, never the `table` compound.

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

- [table](table.md): the parts DataTable renders through, plus the toolbar parts and cell presets for its slots.
- [pagination](pagination.md): the strip `DataTablePagination` wires under the viewport.
- [empty-state](empty-state.md): the default `empty` slot; override it for resource copy and actions.
- [data-grid](data-grid.md): cells edited in place.
- [listing-table-section](listing-table-section.md): a marketing preview, composed from `table`.
- [item](item.md): rows without columns.
- [filter-menu](filter-menu.md): the default console list filter, which `TableFilter` hosts: known values per field (status, region, owner) as chips.
- [property-filter](property-filter.md): typed queries with operators (Status = Active, Requests > 100) or kept free text; `TableFilter type="property"` wires it (AND only).
- [collection-preferences](collection-preferences.md): every "how this list looks" setting goes through it (page size, visible and ordered columns, density, wrap); with no `columns`, in the toolbar, it edits this table's.

## API

Props, events and slots, with their types and defaults: [data-table/api.md](data-table/api.md).

- Props: `maxHeight`, `bordered`, `columns`, `rowKey`, `sortable`, `selectable`, `rowSelectable`, `selectOnRowClick`, `manualSorting`, `manualFiltering`, `loading`, `error`, `stackable`, `wrapLines`, `striped`, `density`, `virtual`, `reorderable`, `rowReorderable`, `getSubRows`, `data`, `sorting`, `selectedKeys`, `columnVisibility`, `openKeys`
- Events: `row-click`, `row-remove`, `filter-apply`, `filter-remove`, `refresh`, `retry`, `export`, `reorder`, `column-resize`, `column-move`
- Slots: `caption`, `title`, `toolbar`, `filters`, `empty`, `loading`, `error`, `load-more`, `pagination`, `footer`

### Parts

- `DataTablePagination`: `@aziontech/ui/data-table-pagination`
- `DataTableLoadMore`: `@aziontech/ui/data-table-load-more`
- `DataTableEmpty`: `@aziontech/ui/data-table-empty`
- `DataTableSkeleton`: `@aziontech/ui/data-table-skeleton`

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:data` | `TRow[]` | `[]` | `update:data` | Row records, usually one-way `:data`; `v-model:data` keeps the order `reorderable` writes back. |
| `v-model:sorting` | `SortingState` | `undefined` | `update:sorting` | TanStack type; uncontrolled it starts unsorted; `setSnapshot()` writes it too. |
| `v-model:selected-keys` | `string[]` | `undefined` | `update:selectedKeys` | Keys of the selected rows, from `rowKey` (as DataGrid, Tree, CardList). |
| `v-model:column-visibility` | `ColumnVisibilityState` | `undefined` | `update:columnVisibility` | TanStack type. |
| `v-model:open-keys` | `string[]` | `undefined` | `update:openKeys` | Tree rows: keys of the open rows (as Tree, SidebarMenu); uncontrolled it starts collapsed; written after a pointer or keyboard toggle. |

## States

- Load states render in the viewport under the header row (toolbar band and header stay put); not enough data: none (one row is data); by precedence loading, error, no match, empty:
  - `loading`: skeleton rows (as many as shown, else `DataTableSkeleton` `rows`, else the page size capped at 10), `aria-busy` on the grid `table`; `DataTablePagination` shows no count it does not know.
  - `error` (never shown as empty): an `EmptyState` (`severity="danger"`, `role="alert"`, `__error`) with `table.errorTitle` and the message, or the `error` slot in an `alert` region. Try again (`__retry`) shows only if the app listens to `retry` or `refresh` and emits `retry` (`refresh` if that is the only listener).
  - No match (search or filters leave no rows, no `empty` slot): `DataTableEmpty`'s no-match block (`__no-match`); its Clear filters (`__clear-filters`) clears both.
  - `empty`: the `empty` slot (`__empty`), by default `DataTableEmpty`.
  - `useListState` announces each change (loading, rows arrived, failed, empty, no match, new filtered count, more rows) in a slotted `DataTableEmpty`'s `emptyTitle` / `noMatch`, else in the catalog sentences.
- `data-empty` on the root and `__scroll` frame while error, empty or no match shows: both grow (`flex-1`) to a flex column parent's height, state centred, pagination at the foot, else content height; rows never stretch it.
- Width: size-contained cells truncate flexible or `minWidth` content; only a fixed `width` or a user resize widens a row; it scrolls sideways only when column floors do not fit. A flexible column (no `width` or `minWidth`) is never narrower than its header (sort affordance included) and keeps its loaded width through reload, error or empty.
- Visual states, `data-state`, `data-selected`, `data-type`, `data-align`, `data-grow`, `data-sortable`, `data-sort` and `data-clickable` on the Table parts, and the always-scrolling viewport, as on [Table](table.md#states).
- Selection: stacked, the header checkbox is `display: none` and a **Select all rows** checkbox with a visible `<label>` (not a screen-reader-only header cell, WCAG 2.5.3; `__stacked-select-all`) above the rows toggles the page, same indeterminate state. A row `rowSelectable` rejects has an empty selection cell, ignores `selectOnRowClick` and is skipped by Select all; the header checkbox reads `all` when every selectable row is.
- Windowed rows: `virtual` renders the rows in view plus 8 each side between `inert` spacer rows, from an even row so stripes stay put (skeleton and stacked layouts render all); uneven rows (`wrapLines`, long text) are measured as they render, so rows in view never shift. Without `virtual`, a list over 200 rows renders its first 50 and mounts more as the `__lazy-rows` spacer (`aria-hidden`, `inert`) nears the viewport, until all are in the DOM; a `data`, sort or filter change drops back to the rows within reach (at least 50). While rows are windowed or missing, the `table` sets `aria-rowcount` (rows + header) and each row `aria-rowindex`.
- Infinite loading: `DataTableLoadMore` in the `load-more` slot.
- Live tail (`TableLiveButton` `v-model`): on scrolls to the top and remembers the first row, which gets `data-live-boundary` (2 px success-coloured top line) once newer rows arrive above; at the top the newest stays in view; scrolled down, rows in view stay still; off clears the boundary.
- Reorderable rows: a 40 px leading column of grip `IconButton`s (`data-reorder-handle`), frozen at the start edge when other columns are. The dragged row sets `data-dragging` (dashed accent outline, 60% opacity), the row under the pointer `data-drop="before" | "after"` (2 px accent line on that edge). While sorted, every grip is disabled and says to clear the sort.

## Accessibility

- Sort keys and the principal column's real link or button (row click is pointer only) as on [Table](table.md#accessibility).
- Keyboard rows (`rules/azion-ui-keyboard.md`) need a `row-click` or `row-remove` listener or tree rows, else body rows are not focusable.
  - Body rows are one roving tab stop (last focused, else the first, `tabindex="0"`, the rest `-1`) with the tree rows' inset ring: `Arrow Down` / `Arrow Up` move, `Home` / `End` go to first / last, `Enter` emits `row-click` with the key press, `Space` toggles selection if `selectable` allows, `Delete` / `Backspace` emits `row-remove` (never with `⌘`, `Ctrl`, `Alt` or `Shift`).
  - Row links and buttons leave the `Tab` order (WAI-ARIA grid model): the table is one stop. `Arrow Right` or `F2` on a row (or `Enter` without `row-click`) focuses its first visible control; `Arrow Right` / `Arrow Left` cross its controls (`Arrow Left` from the first returns to the row); `Arrow Down` / `Arrow Up` reach the same place in the next / previous row (or that row); `Esc` returns to the row. Tree rows use `F2` (arrows expand). Keys a control handles (`preventDefault`: the reorder grip, a menu trigger), and all but `Esc` in a text field, are its own.
  - A removed row hands the tab stop, in the same render, to the row now at its index (else the last), where a dialog restoring focus to its removed trigger lands. If the focused row leaves `data` while focus is on the page (a dialog closed, or the row had it) or the footer (last row gone), focus goes to the row at its index, else the previous, else the table (`tabindex="-1"`, `focus-visible` ring), after any open modal layer, never taking focus moved elsewhere.
- ARIA and markup as on [Table](table.md#accessibility); passed `aria-*` go on the grid `table` (`<testid>__table`), `role="treegrid"` for tree rows; the root, not the `table`, holds the applied filters, stacked select-all, empty state and pagination (`DataTablePagination`'s `TableFooter` region). The `caption` slot is the table's `caption`.
- Grips (reorderable rows, movable columns) are buttons named `Reorder <row name>, position <n> of <total>` / `Move <column>`, with a visually hidden hint `Drag, or press Arrow Up or Arrow Down to move.` (or the lock reason) / `Drag, or press Arrow Left or Arrow Right to move.`. Arrow Up / Arrow Down / Home / End move the row, and `Home` / `End` a column to its run's ends; column arrows step one place toward inline start / end. Focus stays on the grip; `Esc` cancels a drag. Polite `useAnnouncer`: `Moved <name> to position <n> of <total>.` (keyboard move, column drop), `Dropped …` (row drop), `Move cancelled.` (cancelled column drag). Dragging is never the only way (WCAG 2.5.7): app column controls can reorder `columns` too.
- Tree rows (APG treegrid row focus) take the row keys, but `Arrow Right` (inline end) opens a closed row or goes to its first child, `Arrow Left` closes an open row or goes to the parent, `Enter` toggles. Row checkboxes and menus stay `Tab`-reachable. The pointer toggle is `aria-hidden` (the row's `aria-expanded` is the state); a row collapsing over a focused descendant takes focus.
- Names: a row checkbox is `table.selectRow` with the principal column's value, else the row key.
- Announcements: `useAnnouncer` speaks a new or cleared sort (`tableSortButton.ascending` / `descending` / `cleared`) and the selected count (`table.selectedCount`); `DataTablePagination`'s bar speaks as on [Pagination](pagination.md#accessibility) (`pagination.info`). The table renders no live or status region of its own.
- Cut-off text: the shared tooltip (`<testid>__truncated__panel`) as on [Table](table.md#accessibility); add no `title` or `Tooltip` for it.

## Right-to-left

- Icons: the tree chevron mirrors (pointing to the inline end when closed); the sort glyph and the reorder and column grips do not.
- Keyboard: tree and column-grip arrows are logical (`logicalArrowKey`), so under `rtl` `Arrow Left` opens a row and moves a column right; reorder keys are vertical; a column drag follows the pointer.
- User data: a plain cell's text keeps `dir="auto"` and `text-align: match-parent` (plus `-webkit-`), so an English value on a right-to-left page sits on its header's edge and truncates at its end; end-aligned columns keep the end edge. Presets' `dir` as on [Table](table.md#right-to-left).

## Responsive

- Container queries, narrow and reflow as on [Table](table.md#responsive); with `stackable`, below the table's `--container-lg` each row becomes a card by CSS alone.
- Touch: sort buttons, checkboxes, grips and row action buttons are at least 24 × 24 px with a fine pointer and 44 × 44 px on a coarse pointer; the sort glyph is always shown, as on [Table](table.md#states). The column grip hides on a coarse pointer and when stacked (a column drag is a mouse gesture).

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

## Examples

29 examples: Default, Densities, Loading, Loading row count, Empty, No match, Error, Selected row, Fixed layout with column sizes, Column width floors, Column lines, Sticky column, Stacked rows, Stacked labels, With checkboxes, Resizable columns, Movable columns, Reorderable rows, Reorderable frozen, Tree rows, Virtual rows, Infinite loading, Live tail, Refresh, Export, Serializable state, With collection, Property filter, Filter menu. Each one with its summary and code: [data-table/examples.md](data-table/examples.md).
