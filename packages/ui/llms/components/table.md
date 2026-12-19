---
title: Table
description: "The table's parts and its markup-only root."
import: "@aziontech/ui/table"
structure: composition
stability: ga
url: https://design.azion.run/components/table
md_url: https://design.azion.run/components/table.md
json_url: https://design.azion.run/components/table.json
---

# Table

> The table's parts and its markup-only root. Compose the anatomy by hand (`Table.Header` / `Table.Body` / `Table.Row` / `Table.HeadCell` / `Table.Cell`): the component owns markup, tokens, accessibility, column sizing (an emphasized principal column), sortable headers, selectable rows and a **freeze system** for sticky columns (an actions column) and a sticky header.

- Import (dot notation): `import Table from '@aziontech/ui/table'`
- Root only (tree-shakeable): `import TableRoot from '@aziontech/ui/table-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [table.json](table.json)

How it works, in full: [table/api.md](table/api.md#overview).

## Usage

One import of the root; every structural part is reached via dot-notation (`<Table.Row>`, `<Table.Cell>`, …). The cell presets and toolbar controls are separate imports (`import TableCellStatus from '@aziontech/ui/table-cell-status'`). The root binding must be PascalCase (`Table`); `table` lowercase collides with the native element.

```vue
<script setup>
  import Table from '@aziontech/ui/table'
</script>

<template>
  <Table max-height="480px">
    <Table.Caption>Workloads</Table.Caption>

    <Table.Header frozen>
      <Table.Row>
        <Table.HeadCell
          :grow="2"
          sortable
          sort-direction="ascending"
          >Name</Table.HeadCell
        >
        <Table.HeadCell>Status</Table.HeadCell>
        <Table.HeadCell
          type="action"
          frozen="end"
          ><span class="sr-only">Actions</span></Table.HeadCell
        >
      </Table.Row>
    </Table.Header>

    <Table.Body>
      <Table.Row selected>
        <Table.Cell :grow="2">acme-prod</Table.Cell>
        <Table.Cell>Active</Table.Cell>
        <Table.Cell
          type="action"
          frozen="end"
          >…</Table.Cell
        >
      </Table.Row>
    </Table.Body>

    <template #footer>
      <Table.Footer>
        
      </Table.Footer>
    </template>
  </Table>
</template>
```

Each sub-component is also a standalone import (`import TableRow from '@aziontech/ui/table-row'`, …): the tree-shaking path when only a few parts are used.

**Three ways in**. A docs page writes a Markdown pipe table, and `DocMarkdown` renders it as this `Table` (`Table.Header`, `Table.Row`, `Table.HeadCell`, `Table.Body`, `Table.Cell`; bordered, lines wrapping, column alignment from `:---:` / `---:`, inline Markdown in the cells), loaded as an async chunk, so a docs table looks like an app table. The site places a table through `listing-table-section`. Sorting, toolbars, the cell presets and the data-driven `DataTable` stay Vue.

## When to use

- Use Table for records that share columns when you compose the rows by hand; for any console list of resources people scan, sort and act on, pass `data` + `columns` to DataTable, which renders through these parts.
- A small, static table, or one whose cells need a layout the column model cannot express: compose `Table.Header` / `Table.Row` / `Table.Cell` by hand. The root loads no engine.
- The parts of a DataTable: the toolbar controls and cell presets go in its slots, each imported from its own entry (`@aziontech/ui/table-search`, `@aziontech/ui/table-cell-status`).
- Use Table for read-and-act content; for repeated records pass `data` + `columns` to `data-table`, and when people edit cells in place use `data-grid`.

## When not to use

- Repeated records with sorting, selection, paging, filtering, virtual rows or tree rows: use `data-table` (`data` + `columns`).
- People edit many cells of many records in place, spreadsheet-style: use `data-grid`.
- A short list of same-field rows added and removed inside a form (environment variables, headers): use `attribute-editor`.
- A short titled preview of a longer listing on a marketing page: use `listing-table-section`.
- A feature-by-feature comparison of Azion with a competitor: use `competitor-comparison-section`.
- Rows of mixed content (media, title, description, actions) that do not share columns: use `item`.
- A grid of selectable cards or options: use `radio-group` with `variant="card"`.
- The same records as a grid of cards: use `card-list` (same collection, card layout).

## Do

- Compose `Table` by hand only for small, static tables; for repeated data use `data-table`, which renders through these parts.
- Mark the row-actions cell `type="action"` with `frozen="end"` so it pins to the trailing edge, and give the principal cell `principal` (or `grow="2"`).
- Name the table: a `Table.Caption` labels it (`aria-labelledby`), or pass `aria-label` on the root.
- Draw a category (an environment, a type, a tier) with `TableCellCategory`, never a coloured `Tag`: one status chip per row, and the category stays neutral.
- Give `TableCellTime` dates from your data. Where the text must not depend on when it renders (an example, a test, a server render the browser hydrates), set `now` on the app's `ConfigProvider` and count sample dates back from that constant; never build them from `Date.now()` / `new Date()` in setup.
- Import the root alone from `table-root`, or each part from its own entry (`table-row`), when only a few parts are used.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `border` is now `bordered`.
- `rowsPerPageOptions` was removed: the data-driven table moved to DataTable: import DataTable from '@aziontech/ui/data-table' and move the tag, its props, events and slots to it; move :page-size-options onto DataTablePagination: import DataTablePagination from '@aziontech/ui/data-table-pagination' and write <template #pagination><DataTablePagination :page-size-options="…" /></template>.
- `columns` was removed: the data-driven table moved to DataTable: import DataTable from '@aziontech/ui/data-table' and move the tag, its props, events and slots to it.
- `columnVisibility` was removed: the data-driven table moved to DataTable: import DataTable from '@aziontech/ui/data-table' and move the tag, its props, events and slots to it.
- `data` was removed: the data-driven table moved to DataTable: import DataTable from '@aziontech/ui/data-table' and move the tag, its props, events and slots to it.
- `enableRowSelection` was removed: the data-driven table moved to DataTable: import DataTable from '@aziontech/ui/data-table' and move the tag, its props, events and slots to it; enableRowSelection is selectable there.
- `enableSorting` was removed: the data-driven table moved to DataTable: import DataTable from '@aziontech/ui/data-table' and move the tag, its props, events and slots to it; enableSorting is sortable there.
- `estimateRowHeight` was removed: the data-driven table moved to DataTable: import DataTable from '@aziontech/ui/data-table' and move the tag, its props, events and slots to it; virtual rows measure themselves; before the first row is measured a row counts 48 px, so drop the prop.

## Related

- [data-table](data-table.md): the data-driven table (`data` + `columns`, TanStack engine) that renders through these parts.
- [data-grid](data-grid.md): the editable, spreadsheet-like grid; a separate grid (`role="grid"`, one roving tab stop, in-cell editors) that shares these tokens, not built on these parts.
- [pagination](pagination.md): the page strip; put it in a `Table.Footer` in the `footer` slot.
- [empty-state](empty-state.md): compose it in a full-width row when a hand-composed table has no rows.
- [item](item.md): list rows without a column structure.
- [listing-table-section](listing-table-section.md): marketing section that composes a DataTable for a linked preview of a list.

## API

Props, events and slots, with their types and defaults: [table/api.md](table/api.md).

- Props: `maxHeight`, `bordered`, `density`, `wrapLines`, `loading`, `error`, `moreRows`, `loadingMore`, `emptyTitle`, `emptyDescription`, `noMatch`, `filtered`
- Events: `retry`, `load-more`
- Slots: `default`, `title`, `toolbar`, `footer`

### Parts

- `Table.Header`: `@aziontech/ui/table-header`
- `Table.Body`: `@aziontech/ui/table-body`
- `Table.Footer`: `@aziontech/ui/table-footer`
- `Table.Caption`: `@aziontech/ui/table-caption`
- `Table.Row`: `@aziontech/ui/table-row`
- `Table.HeadCell`: `@aziontech/ui/table-head-cell`
- `Table.Cell`: `@aziontech/ui/table-cell`
- `TableCellStatus`: `@aziontech/ui/table-cell-status`
- `TableCellCategory`: `@aziontech/ui/table-cell-category`
- `TableCellLink`: `@aziontech/ui/table-cell-link`
- `TableCellId`: `@aziontech/ui/table-cell-id`
- `TableCellTime`: `@aziontech/ui/table-cell-time`
- `TableCellTags`: `@aziontech/ui/table-cell-tags`
- `TableCellActions`: `@aziontech/ui/table-cell-actions`
- `Table.SortButton`: `@aziontech/ui/table-sort-button`
- `Table.Toolbar`: `@aziontech/ui/table-toolbar`
- `TableSearch`: `@aziontech/ui/table-search`
- `TableFilter`: `@aziontech/ui/table-filter`
- `TableExportButton`: `@aziontech/ui/table-export-button`
- `TableRefreshButton`: `@aziontech/ui/table-refresh-button`
- `TableLiveButton`: `@aziontech/ui/table-live-button`

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `selected`
- The viewport is always a scroll container (`overflow: auto`): horizontal scroll is automatic when columns overflow; vertical scroll engages only when `maxHeight` constrains the content.
- `data-frozen` on TableHeader (`true`), TableHeadCell / TableCell (`start` | `end`), and TableRow (`true`). A frozen head/body cell renders a CSS-only fade (gradient pseudo-element) just outside its inner edge that dissolves the horizontally scrolling content into the row background (`from-transparent` > `var(--table-row-bg)`, the row-published color, so it matches the row on hover/selected): `frozen=start` fades on the right, `frozen=end` on the left. The fade tints nothing; it only masks the content sliding under the pinned column.
- `data-state` on TableRow: `selected` | `unselected`; `data-selected` mirrors the `selected` prop; `aria-selected` set when selected.
- `data-type` on TableHeadCell (`default` | `checkbox` | `action` | `slot`) and TableCell (`default` | `checkbox` | `action`).
- `data-row-end` on a head cell (set by DataTable on its last resizable column): while the scroll frame has neither `data-overflow-start` nor `data-overflow-end`, the cell hides its resize handle, because that edge is the table's own edge and cannot move without leaving a gap.
- `data-align` on head/body cells: `start` | `center` | `end`. A sortable `end` head cell draws its sort button right before the label, and the pair sits on the cell's end edge, so the label's end edge lines up with the figures under it and the button stays next to the label it sorts, never at the far start of the cell.
- `data-grow` on head/body cells: `1` | `2` | `3` (flex weight).
- `data-sortable` and `data-sort` (`none` | `ascending` | `descending`) on TableHeadCell; `aria-sort` mirrors `data-sort`.
- `data-sort` (`none` | `ascending` | `descending`) on TableSortButton.
- `data-clickable` on TableCell mirrors the `clickable` prop.
- Responsive toolbar: the root is the `@container/table`; the toolbar wraps, and below `@md` of the table the `toolbar` slot moves under the title and starts at the start edge. `Table.Toolbar` wraps its controls.
- List states: while the app sets any of `loading`, `error`, `moreRows`, `loadingMore`, `emptyTitle`, `emptyDescription`, `noMatch` or `filtered`, `Table.Body` renders one more row (`data-slot="table-body-state"`, one cell, sticky to the start edge) in a second `tbody` right after its rows, so the rows' own `tbody` keeps a plain last-child rule that a virtual scroll does not restyle holding the shared `ListState` (`size="medium"`, testid `table-body__state`). It shows the loading row, the failed state with Try again (`retry`), the no-data state (`emptyTitle`, `emptyDescription`) or the no-match state (`noMatch`, when `filtered`) while the body has no rows, and Load more (`load-more`) or the loading-more row after the rows; otherwise the row is `hidden`. The body counts its rendered rows through the shared `countRenderedNodes`, and `ListState` announces each change through the page's one live region. With none of these props set, the body renders no state row, as before. `loading` and `loadingMore` set `aria-busy` on the `table` and the toolbar controls read `loading`.

## Accessibility

- Keyboard map: `Tab` focuses the sort button of each sortable column (one tab stop per column, as in the APG sortable table: the header cell itself is not focusable and carries `aria-sort`) and interactive cell content; `Enter`/`Space` on the sort button moves the sort one step (ascending, descending, then unsorted); on a movable column `Tab` reaches the grip before the sort button, and `Arrow Left` / `Arrow Right` (inline start / inline end, so they swap under `rtl`) and `Home` / `End` on it ask to move the column (`move-keydown`); row click is mouse/touch (no keyboard trap). Body rows are not focusable, so `row-click` is never the only way to open a record: the principal column carries a real link or button (`TableCellLink`, or the `cell-<id>` slot with an anchor, as the Default example does), which keyboard and screen-reader users reach instead (WCAG 2.1.1).
- ARIA and markup: the parts are native table elements. The grid element inside the scroll viewport (testid `<testid>__table`) is a `table`, not the root: the root also holds the toolbar band, the focusable scroll viewport and the footer, none of which may sit inside a `table`. Every `aria-*` attribute passed to `Table` (`aria-label`, `aria-labelledby`, `aria-describedby`…) is forwarded to that element; every other attribute stays on the root. `table-caption` is a `caption` that names the table, and the `table` also takes `aria-labelledby` to it unless the consumer names it with `aria-label`/`aria-labelledby`. The default slot is the table's content, so it holds `TableCaption`, `TableHeader` and `TableBody` only; anything else goes in `footer` or around the `Table`. `table-header` is a `thead`, `table-body` a `tbody`, `table-row` a `tr`, `table-head-cell` a `th` with `aria-sort` when sortable, `table-cell` a `td`; `table-footer` stays a `div` (it hosts pagination or an action, not rows); selected rows set `aria-selected`. Every part keeps its flex layout (`display: flex` on the native element), so column sizing, sticky header, frozen columns and stacked rows render as before.
- Pause, Stop, Hide (WCAG 2.2.2): the `TableLiveButton` dot pulses for as long as the live tail runs. The pulse is an essential status signal (it shows the stream is running, and stops when the stream stops), so it takes `animate-status-pulse` (the catalog's status pulse; `animate-pulse` is the Skeleton loading placeholder's); the user stops it with the same button, and `motion-reduce:animate-none` keeps it still.
- Cut-off text: hovering a `truncate` (or `line-clamp-2`) element inside a body or header cell opens a tooltip (`role="tooltip"`, testid `<testid>__truncated__panel`, wired to the text with `aria-describedby`) with its full text after 200 ms, only when the text is cut off; a value that fits shows nothing, and an element inside a preset's own enabled tooltip (`TableCellLink`'s "Open …") is left to it. One shared tooltip per table, loaded on the first hover of cut-off text. Touch reads the full value on the record's page or with `wrap-lines`. The consumer adds no `title` or `Tooltip` for the same text (WCAG 1.4.13: dismissible with `Esc`, hoverable, persistent).
- Filter names: `TableFilter` hosts `FilterMenu` (its trigger counts the applied fields in its name) or `PropertyFilter` (a combobox named by `title`); see their specs.

## Right-to-left

- Icons: the external mark of `TableCellLink` and the sort glyph do not mirror; a directional glyph passed as `icon` mirrors through the shared directional set, never `rtl:rotate-180`.
- Keyboard: the sort button takes `Enter` / `Space` only; no arrow keys, so nothing changes under `rtl`.
- User data: `TableCellId` wraps the identifier in `dir="ltr"`; `TableCellTags` gives each tag text `dir="auto"`; `TableCellTime` gives its relative time `dir="auto"`; `TableCellCategory` gives the label text `dir="auto"`, since a category such as an environment name is often the app's data.

## Responsive

- Container queries: the root is `@container/table`; below `@md` of the table the `toolbar` slot moves under the title.
- Narrow (≤ 640 px or a narrow container): the grid keeps its columns and scrolls sideways inside the viewport, with the scroll cue on the edge that hides columns; the cell presets truncate their label instead of wrapping, unless the root's `wrapLines` (or `TableCellLink`'s own) lets them wrap.
- Touch: the sort button and the row action control are small `IconButton`s (28 px) with a 44 px hit area on a coarse pointer; a `TableCellLink` gets a hit area of at least 44 × 44 px on a coarse pointer. The sort button shows on every sortable column on a coarse pointer, and on hover, focus and the sorted column on a fine pointer; tapping it sorts (the header cell itself is not a control).
- Reflow: a data table is the WCAG 1.4.10 exception for two-dimensional content: the viewport scrolls horizontally inside the table, never the page.

## Internationalization

In full on the API page: [table/api.md](table/api.md#internationalization).

## Examples

6 examples: Default, Loading, Empty, Error, Clickable names, Cell presets. Each one with its summary and code: [table/examples.md](table/examples.md).
