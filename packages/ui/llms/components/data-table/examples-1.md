# Data Table examples, page 1 of 2

> Part of [the examples of Data Table](../data-table/examples.md).

Each example ships in `@aziontech/ui`: open its file for the code.

On this page: [Default](#default) · [Sizes: Densities](#sizes-densities) · [States: Loading](#states-loading) · [States: Loading row count](#states-loading-row-count) · [States: Empty](#states-empty) · [States: No match](#states-no-match) · [States: Error](#states-error) · [States: Selected row](#states-selected-row) · [Layout: Fixed layout with column sizes](#layout-fixed-layout-with-column-sizes) · [Layout: Column width floors](#layout-column-width-floors) · [Layout: Column lines](#layout-column-lines) · [Layout: Sticky column](#layout-sticky-column) · [Layout: Stacked rows](#layout-stacked-rows) · [Layout: Stacked labels](#layout-stacked-labels)

## Default

Start here for a console list of records. Pass `:data` and `:columns` and the engine renders sortable headers, status `Tag`s and per-row action menus; `DataTablePagination` in the `pagination` slot pages the rows. The table has no outer border by default; set `bordered` to draw one. A row click opens the same route as the linked name (shown in a route line where the console calls `router.push`), the row menu's View and Edit open the workload, Duplicate adds a copy and Delete asks in a `ConfirmDialog` before it removes the row.

File: `examples/data-table/default.vue`

## Sizes: Densities

The whole `density` scale side by side, to pick how many rows fit on screen. `comfortable` (the default) draws 48px rows; `compact` sets the header and the rows at once, with a reduced height (36px rows) and padding, so the table opens straight onto that header row. Use `compact` for long lists people scan. It combines with frozen columns: the frozen Name and actions columns stay pinned while the middle columns scroll, and the denser header stays sticky within the scroll viewport.

File: `examples/data-table/densities.vue`

## States: Loading

Use it while the data loads: `loading` renders skeleton rows aligned to the columns and sets `aria-busy`.

File: `examples/data-table/loading.vue`

## States: Loading row count

Use it for a list that holds a few rows, so the page does not jump when they arrive: `DataTableSkeleton` in the `loading` slot sets the count of skeleton rows of the first load with `rows`. Without it a first load draws the page size capped at 10, and a reload draws one skeleton row per row already shown.

File: `examples/data-table/loading-row-count.vue`

## States: Empty

Use it when the list has no data yet. When `data` is empty, the table renders a default empty state in the `#empty` slot: an illustration, a title and a short description. Override the `#empty` slot to supply your own copy and call-to-action (a Create button or a documentation link).

File: `examples/data-table/empty.vue`

## States: No match

Use it when a search or filter hides every row: the table shows No matching rows with a Clear filters button that clears the search text and the applied filters, distinct from the empty state of a table with no data. The `empty` slot, when passed, owns both cases. `DataTableEmpty` in the `empty` slot sets the words of both blocks (`empty-title`, `no-match`) and keeps Clear filters.

File: `examples/data-table/no-match.vue`

## States: Error

Use it when a load fails. `error` holds the message and replaces the rows with a danger state announced as an alert, never the empty state. When the app listens to `retry`, a Try again button emits it; the `error` slot (scope `{ message }`) replaces the default block.

File: `examples/data-table/error.vue`

## States: Selected row

Use it to open a list with a row already picked. The second row is pre-selected via `v-model:selected-keys`, rendering the `var(--bg-selected)` surface and `aria-selected`. With `select-on-row-click`, clicking anywhere on an inert part of a row toggles its selection.

File: `examples/data-table/selected-row.vue`

## Layout: Fixed layout with column sizes

Use it when every column has a known size. Each column declares a preferred pixel `width` and a `minWidth` its content fits in: in a wide table the columns share the spare space in proportion to their widths, in a narrow one each gives way down to its `minWidth`, and the viewport scrolls horizontally only when those floors sum past it.

File: `examples/data-table/fixed-layout-with-column-sizes.vue`

## Layout: Column width floors

Use it for short-content columns such as a status chip or a protocol. They declare a `minWidth` floor instead of a fixed `width`. The table measures each of them (its header, sort affordance included, and every rendered cell) and pins the column to whichever is larger, as one width shared by the header and every body cell. Status settles on its header, because the chips under it are shorter than the word; Protocol grows past the floor to fit `HTTP & HTTPS`. A fixed `width` is a bet in both directions: wide enough for the protocol wastes space on the status, tight enough for the status truncates the protocol. The measured width tracks the rendered page, so paging or sorting longer content into view can widen the column.

File: `examples/data-table/column-width-floors.vue`

## Layout: Column lines

Use it when people read across a wide grid. Every column sets `divided`, so a line rules each column from the header to the last row; the last cell of a row draws none. `useCollection` sets it from the `columnLines` preference, the Column lines switch of a list page's View settings.

File: `examples/data-table/column-lines.vue`

## Layout: Sticky column

Use it when extra columns (Protocol, Domains, Origins, Created) push the rows past the surface. The Name column is pinned to the start edge (`frozen: "start"`) and the actions menu to the end edge (`frozen: "end"`): both stay put while the middle columns, held at their `minWidth`, scroll horizontally underneath, with a CSS-only edge fade dissolving the scrolling content under each pinned column.

File: `examples/data-table/sticky-column.vue`

## Layout: Stacked rows

Use it for a short list in a narrow box, such as a side panel. With `stackable` each row becomes a card with the release name as its title and Area and Released as label and value lines. Opt-in; a console list keeps its scrolling grid on a phone.

File: `examples/data-table/stacked-rows.vue`

## Layout: Stacked labels

Use it when stacked rows hold long text. `stackedLabel` on a column puts its label `above` a full-width value, or leaves it `hidden` when the value reads without it, such as a type or a description; an empty value then takes no line.

File: `examples/data-table/stacked-labels.vue`
