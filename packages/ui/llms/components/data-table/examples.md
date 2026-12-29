# Data Table examples

> Every example of [Data Table](../data-table.md).

Each example ships in `@aziontech/ui`: open its file for the code.

On this page: [Default](#default) · [Sizes](#sizes) · [States](#states) · [Layout](#layout) · [Behavior](#behavior) · [Compositions](#compositions)

## Default

Start here for a console list of records. Pass `:data` and `:columns` and the engine renders sortable headers, status `Tag`s and per-row action menus; `DataTablePagination` in the `pagination` slot pages the rows. The table has no outer border by default; set `bordered` to draw one. A row click opens the same route as the linked name (shown in a route line where the console calls `router.push`), the row menu's View and Edit open the workload, Duplicate adds a copy and Delete asks in a `ConfirmDialog` before it removes the row.

File: `examples/data-table/default.vue`

## Sizes

### Densities

The whole `density` scale side by side, to pick how many rows fit on screen. `comfortable` (the default) draws 48px rows; `compact` sets the header and the rows at once, with a reduced height (36px rows) and padding, so the table opens straight onto that header row. Use `compact` for long lists people scan. It combines with frozen columns: the frozen Name and actions columns stay pinned while the middle columns scroll, and the denser header stays sticky within the scroll viewport.

File: `examples/data-table/densities.vue`

## States

### Loading

Use it while the data loads: `loading` renders skeleton rows aligned to the columns and sets `aria-busy`.

File: `examples/data-table/loading.vue`

### Loading row count

Use it for a list that holds a few rows, so the page does not jump when they arrive: `DataTableSkeleton` in the `loading` slot sets the count of skeleton rows of the first load with `rows`. Without it a first load draws the page size capped at 10, and a reload draws one skeleton row per row already shown.

File: `examples/data-table/loading-row-count.vue`

### Empty

Use it when the list has no data yet. When `data` is empty, the table renders a default empty state in the `#empty` slot: an illustration, a title and a short description. Override the `#empty` slot to supply your own copy and call-to-action (a Create button or a documentation link).

File: `examples/data-table/empty.vue`

### No match

Use it when a search or filter hides every row: the table shows No matching rows with a Clear filters button that clears the search text and the applied filters, distinct from the empty state of a table with no data. The `empty` slot, when passed, owns both cases. `DataTableEmpty` in the `empty` slot sets the words of both blocks (`empty-title`, `no-match`) and keeps Clear filters.

File: `examples/data-table/no-match.vue`

### Error

Use it when a load fails. `error` holds the message and replaces the rows with a danger state announced as an alert, never the empty state. When the app listens to `retry`, a Try again button emits it; the `error` slot (scope `{ message }`) replaces the default block.

File: `examples/data-table/error.vue`

### Selected row

Use it to open a list with a row already picked. The second row is pre-selected via `v-model:selected-keys`, rendering the `var(--bg-selected)` surface and `aria-selected`. With `select-on-row-click`, clicking anywhere on an inert part of a row toggles its selection.

File: `examples/data-table/selected-row.vue`

## Layout

### Fixed layout with column sizes

Use it when every column has a known size. Each column declares a preferred pixel `width` and a `minWidth` its content fits in: in a wide table the columns share the spare space in proportion to their widths, in a narrow one each gives way down to its `minWidth`, and the viewport scrolls horizontally only when those floors sum past it.

File: `examples/data-table/fixed-layout-with-column-sizes.vue`

### Column width floors

Use it for short-content columns such as a status chip or a protocol. They declare a `minWidth` floor instead of a fixed `width`. The table measures each of them (its header, sort affordance included, and every rendered cell) and pins the column to whichever is larger, as one width shared by the header and every body cell. Status settles on its header, because the chips under it are shorter than the word; Protocol grows past the floor to fit `HTTP & HTTPS`. A fixed `width` is a bet in both directions: wide enough for the protocol wastes space on the status, tight enough for the status truncates the protocol. The measured width tracks the rendered page, so paging or sorting longer content into view can widen the column.

File: `examples/data-table/column-width-floors.vue`

### Column lines

Use it when people read across a wide grid. Every column sets `divided`, so a line rules each column from the header to the last row; the last cell of a row draws none. `useCollection` sets it from the `columnLines` preference, the Column lines switch of a list page's View settings.

File: `examples/data-table/column-lines.vue`

### Sticky column

Use it when extra columns (Protocol, Domains, Origins, Created) push the rows past the surface. The Name column is pinned to the start edge (`frozen: "start"`) and the actions menu to the end edge (`frozen: "end"`): both stay put while the middle columns, held at their `minWidth`, scroll horizontally underneath, with a CSS-only edge fade dissolving the scrolling content under each pinned column.

File: `examples/data-table/sticky-column.vue`

### Stacked rows

Use it for a short list in a narrow box, such as a side panel. With `stackable` each row becomes a card with the release name as its title and Area and Released as label and value lines. Opt-in; a console list keeps its scrolling grid on a phone.

File: `examples/data-table/stacked-rows.vue`

### Stacked labels

Use it when stacked rows hold long text. `stackedLabel` on a column puts its label `above` a full-width value, or leaves it `hidden` when the value reads without it, such as a type or a description; an empty value then takes no line.

File: `examples/data-table/stacked-labels.vue`

## Behavior

### With checkboxes

Use it when people act on several rows at once. A leading selection column (`selectable`) gives each row a checkbox and the header a select-all box that reflects the all, none or indeterminate state. Selection is exposed via `v-model:selected-keys`.

File: `examples/data-table/with-checkboxes.vue`

### Resizable columns

Use it to keep the width people choose. Every column resizes by default: drag a header divider and only that column changes, the table grows. A click on the divider opens a menu with Wider and Narrower; on a touch screen the header shows a button for it. `@column-resize` saves the width to localStorage and the column `width` restores it. Frozen and action columns never resize.

File: `examples/data-table/resizable-columns.vue`

### Movable columns

Use it when people order the columns themselves. Columns that set `movable` draw a grip in their header: drag it, click it for Move left and Move right, or focus it and press Arrow Left or Arrow Right, to move the column among its neighbours. `@column-move` hands back the new order, which the example passes back through `columns`. The frozen Name column never moves.

File: `examples/data-table/movable-columns.vue`

### Reorderable rows

Use it when the order of the rows means something, such as rules that run in order. `reorderable` adds a leading grip to every row: drag it, click it for a menu with the moves, or focus it and press Arrow Up, Arrow Down, Home or End. The table emits `update:data` with the new order (bind `v-model:data`) and `reorder` with `{ from, to, row }`, announces each move in a polite status region, and locks the grips while a sort is applied.

File: `examples/data-table/reorderable-rows.vue`

### Reorderable frozen

Use it for a reorderable list that also scrolls sideways and selects rows. With a frozen first column and row selection, the grip and the selection checkbox stay pinned at the start edge, side by side, while the other columns scroll under them.

File: `examples/data-table/reorderable-frozen.vue`

### Tree rows

Use it for records that hold other records, such as accounts and their sub-accounts. `get-sub-rows` returns each row's children, which open under a chevron in the principal column, indented one step per level. The grid becomes a `treegrid` (`aria-level`, `aria-expanded`, `aria-setsize`, `aria-posinset`) with one row in the tab order: Arrow Up and Arrow Down move between rows, Arrow Right opens a row or enters it, Arrow Left closes it or goes to the parent, Enter toggles it and Space selects it. `v-model:open-keys` holds the open rows; selection stays per row.

File: `examples/data-table/tree-rows.vue`

### Virtual rows

Use it for thousands of rows on one page. With `virtual`, only the rows in view render (plus a few above and below), the rest are space, so ten thousand rows mount and scroll fast. The viewport scrolls within `max-height` (40rem when empty); a row counts 48 px until the first row is measured.

File: `examples/data-table/virtual-rows.vue`

### Infinite loading

Use it for a long feed such as requests, loaded page by page as people scroll. `DataTableLoadMore` in the `load-more` slot, with `more-rows` and `@load-more`, in a `virtual` table: as the end of the requests nears the viewport the table asks for the next page, shows `Loading more rows` while its `loading` is true, offers a Load more button for keyboard users, and reads `No more rows` after the last page.

File: `examples/data-table/infinite-loading.vue`

### Live tail

Use it to follow new records as they arrive, such as requests. `TableLiveButton` toggles its `v-model`: while live the app prepends new requests, the table stays on the newest row and a line marks the first request older than the moment live started.

File: `examples/data-table/live-tail.vue`

### Refresh

Use it for a list whose data changes on the server. `TableRefreshButton` with `loading` spins while the current rows stay on screen, an `Updated` line beside it uses `TableCellTime` (relative, absolute on the tooltip, re-rendered every minute), and auto-refresh (a `Switch` inside a `label`, so the word toggles it too) is off by default, runs every 30 seconds when turned on and skips a tick while the tab is hidden.

File: `examples/data-table/refresh.vue`

### Export

Use it when people take the list to a spreadsheet. `TableExportButton` in the toolbar writes the visible, ordered and filtered rows as CSV, named by its `filename`.

File: `examples/data-table/export.vue`

### Serializable state

Use it to keep a view across visits or share it in a link. `getSnapshot()` saves the sort, page, visible columns and filters as a plain object and `setSnapshot()` restores it; the app keeps the snapshot in the URL or storage.

File: `examples/data-table/serializable-state.vue`

## Compositions

### With collection

Use it for a list the server pages, sorts and searches. In server mode of `useCollection`, `fetch` receives the text, sort, page and page size (and an abort signal) and returns one page and the total; `tableProps` binds data, loading, sorting and selection in one `v-bind`, `paginationProps` binds `DataTablePagination` (with `manual`) in the `pagination` slot, and selection survives paging.

File: `examples/data-table/with-collection.vue`

### Property filter

Use it when people filter by typed conditions. `TableFilter type="property"` hosts a `PropertyFilter` over the table's filter fields: type a property, an operator and a value (Status = Active, Name contains api) and each token becomes one of the table's `filters`, combined with AND. One filter is applied, so the field opens on its token; remove it and every row returns.

File: `examples/data-table/property-filter.vue`

### Filter menu

Use it for the default console filter, picking values of known fields. `TableFilter` (the menu type, the default) opens the drill-in `FilterMenu` over the table's filter fields (Status picks one value, Region several, Last modified a period or a custom range) and each pick writes the table's `filters`; `FilterMenu.ChipGroup` in the `filters` slot shows the applied fields as chips, linked to the table with no wiring. Beside it, `CollectionPreferences` with only its columns section reads the table's columns from context: Name cannot hide, so it stays locked, and Confirm writes the visible columns and their order back to the table.

File: `examples/data-table/filter-menu.vue`
