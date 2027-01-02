# Data Table examples, page 2 of 2

> Part of [the examples of Data Table](../data-table/examples.md).

Each example ships in `@aziontech/ui`: open its file for the code.

On this page: [Behavior: With checkboxes](#behavior-with-checkboxes) · [Behavior: Resizable columns](#behavior-resizable-columns) · [Behavior: Movable columns](#behavior-movable-columns) · [Behavior: Reorderable rows](#behavior-reorderable-rows) · [Behavior: Reorderable frozen](#behavior-reorderable-frozen) · [Behavior: Tree rows](#behavior-tree-rows) · [Behavior: Virtual rows](#behavior-virtual-rows) · [Behavior: Infinite loading](#behavior-infinite-loading) · [Behavior: Live tail](#behavior-live-tail) · [Behavior: Refresh](#behavior-refresh) · [Behavior: Export](#behavior-export) · [Behavior: Serializable state](#behavior-serializable-state) · [Compositions: With collection](#compositions-with-collection) · [Compositions: Property filter](#compositions-property-filter) · [Compositions: Filter menu](#compositions-filter-menu)

## Behavior: With checkboxes

Use it when people act on several rows at once. A leading selection column (`selectable`) gives each row a checkbox and the header a select-all box that reflects the all, none or indeterminate state. Selection is exposed via `v-model:selected-keys`.

File: `examples/data-table/with-checkboxes.vue`

## Behavior: Resizable columns

Use it to keep the width people choose. Every column resizes by default: drag a header divider and only that column changes, the table grows. A click on the divider opens a menu with Wider and Narrower; on a touch screen the header shows a button for it. `@column-resize` saves the width to localStorage and the column `width` restores it. Frozen and action columns never resize.

File: `examples/data-table/resizable-columns.vue`

## Behavior: Movable columns

Use it when people order the columns themselves. Columns that set `movable` draw a grip in their header: drag it, click it for Move left and Move right, or focus it and press Arrow Left or Arrow Right, to move the column among its neighbours. `@column-move` hands back the new order, which the example passes back through `columns`. The frozen Name column never moves.

File: `examples/data-table/movable-columns.vue`

## Behavior: Reorderable rows

Use it when the order of the rows means something, such as rules that run in order. `reorderable` adds a leading grip to every row: drag it, click it for a menu with the moves, or focus it and press Arrow Up, Arrow Down, Home or End. The table emits `update:data` with the new order (bind `v-model:data`) and `reorder` with `{ from, to, row }`, announces each move in a polite status region, and locks the grips while a sort is applied.

File: `examples/data-table/reorderable-rows.vue`

## Behavior: Reorderable frozen

Use it for a reorderable list that also scrolls sideways and selects rows. With a frozen first column and row selection, the grip and the selection checkbox stay pinned at the start edge, side by side, while the other columns scroll under them.

File: `examples/data-table/reorderable-frozen.vue`

## Behavior: Tree rows

Use it for records that hold other records, such as accounts and their sub-accounts. `get-sub-rows` returns each row's children, which open under a chevron in the principal column, indented one step per level. The grid becomes a `treegrid` (`aria-level`, `aria-expanded`, `aria-setsize`, `aria-posinset`) with one row in the tab order: Arrow Up and Arrow Down move between rows, Arrow Right opens a row or enters it, Arrow Left closes it or goes to the parent, Enter toggles it and Space selects it. `v-model:open-keys` holds the open rows; selection stays per row.

File: `examples/data-table/tree-rows.vue`

## Behavior: Virtual rows

Use it for thousands of rows on one page. With `virtual`, only the rows in view render (plus a few above and below), the rest are space, so ten thousand rows mount and scroll fast. The viewport scrolls within `max-height` (40rem when empty); a row counts 48 px until the first row is measured.

File: `examples/data-table/virtual-rows.vue`

## Behavior: Infinite loading

Use it for a long feed such as requests, loaded page by page as people scroll. `DataTableLoadMore` in the `load-more` slot, with `more-rows` and `@load-more`, in a `virtual` table: as the end of the requests nears the viewport the table asks for the next page, shows `Loading more rows` while its `loading` is true, offers a Load more button for keyboard users, and reads `No more rows` after the last page.

File: `examples/data-table/infinite-loading.vue`

## Behavior: Live tail

Use it to follow new records as they arrive, such as requests. `TableLiveButton` toggles its `v-model`: while live the app prepends new requests, the table stays on the newest row and a line marks the first request older than the moment live started.

File: `examples/data-table/live-tail.vue`

## Behavior: Refresh

Use it for a list whose data changes on the server. `TableRefreshButton` with `loading` spins while the current rows stay on screen, an `Updated` line beside it uses `TableCellTime` (relative, absolute on the tooltip, re-rendered every minute), and auto-refresh (a `Switch` inside a `label`, so the word toggles it too) is off by default, runs every 30 seconds when turned on and skips a tick while the tab is hidden.

File: `examples/data-table/refresh.vue`

## Behavior: Export

Use it when people take the list to a spreadsheet. `TableExportButton` in the toolbar writes the visible, ordered and filtered rows as CSV, named by its `filename`.

File: `examples/data-table/export.vue`

## Behavior: Serializable state

Use it to keep a view across visits or share it in a link. `getSnapshot()` saves the sort, page, visible columns and filters as a plain object and `setSnapshot()` restores it; the app keeps the snapshot in the URL or storage.

File: `examples/data-table/serializable-state.vue`

## Compositions: With collection

Use it for a list the server pages, sorts and searches. In server mode of `useCollection`, `fetch` receives the text, sort, page and page size (and an abort signal) and returns one page and the total; `tableProps` binds data, loading, sorting and selection in one `v-bind`, `paginationProps` binds `DataTablePagination` (with `manual`) in the `pagination` slot, and selection survives paging.

File: `examples/data-table/with-collection.vue`

## Compositions: Property filter

Use it when people filter by typed conditions. `TableFilter type="property"` hosts a `PropertyFilter` over the table's filter fields: type a property, an operator and a value (Status = Active, Name contains api) and each token becomes one of the table's `filters`, combined with AND. One filter is applied, so the field opens on its token; remove it and every row returns.

File: `examples/data-table/property-filter.vue`

## Compositions: Filter menu

Use it for the default console filter, picking values of known fields. `TableFilter` (the menu type, the default) opens the drill-in `FilterMenu` over the table's filter fields (Status picks one value, Region several, Last modified a period or a custom range) and each pick writes the table's `filters`; `FilterMenu.ChipGroup` in the `filters` slot shows the applied fields as chips, linked to the table with no wiring. Beside it, `CollectionPreferences` with only its columns section reads the table's columns from context: Name cannot hide, so it stays locked, and Confirm writes the visible columns and their order back to the table.

File: `examples/data-table/filter-menu.vue`
