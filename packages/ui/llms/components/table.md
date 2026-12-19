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

The root is light: it frames the scroll viewport, the toolbar band (`title` / `toolbar` slots) and the `footer`, and loads no table engine. For repeated records pass `data` + `columns` to [`data-table`](data-table.md) instead: DataTable renders through these same parts, and the context-aware toolbar parts (`TableSearch`, `TableFilter`, `TableExportButton`, `TableRefreshButton`, `TableLiveButton`) and the cell presets (`TableCellLink`, `TableCellId`, `TableCellStatus`, `TableCellCategory`, `TableCellTags`, `TableCellTime`, `TableCellActions`) go in its slots. Inside a hand-composed `Table` the toolbar parts have no rows to act on. **What the compound carries.** `@aziontech/ui/table` attaches only the structural parts (`Header`, `Body`, `Footer`, `Caption`, `Row`, `HeadCell`, `Cell`, `SortButton`, `Toolbar`), so a hand-composed table costs what its parts cost. The toolbar controls and the cell presets compose `Tooltip`, `DropdownMenu`, `Popover`, `Input` and `CopyButton`; each is imported from its own entry (`@aziontech/ui/table-search`, `@aziontech/ui/table-cell-status`, …) and is not attached to the compound, so a screen pays only for the ones it renders. **Cell presets.** Seven presets render the cells every list repeats, each inside a cell (or a DataTable `#cell-<id>` slot): `TableCellLink` (a name or a fact value that opens something, in a cell, a `KeyValueList` or a summary card: an address, a route or, with `clickable`, a drawer, an editor or a picker; it reads as default text, never in the link colour; an optional muted leading glyph (`icon`) for the provider or resource type, a 12 px external mark on an address outside the app only (never on an in-app route), a tooltip naming the destination, default text with an underline on hover only (never at rest, in a table or outside one); optional `+N` overflow through `OverflowCount` and a copy button pinned to the end edge; `href` and a string `to` pass the shared `safeHref` check, so an unsafe scheme (`javascript:`, `data:`, any scheme but `http`, `https`, `mailto`, `tel`) or a protocol-relative `//host` renders the label as plain text with no link, tooltip or external mark), `TableCellId` (an identifier with its copy button), `TableCellStatus` (the row's state as one `StatusIndicator`, a dot and a word, a spinner while `loading`), `TableCellCategory` (which kind a row is, an environment, a type or a tier: one neutral `Tag` that takes no severity, so a category never competes with the row's status colour), `TableCellTags` (as many tags as fit, the rest behind `+N`), `TableCellTime` (avatar of the author plus a relative time that updates every minute, or counts from the nearest `ConfigProvider`'s `now`, the absolute time on the tooltip and for screen readers; with no provider `now`, a server render prints the UTC date and the cell switches to the relative time once mounted, so hydration never mismatches) and `TableCellActions` (the row menu named after the row). **Types** (declared in `injection-key.ts`, re-exported by `./table`): the column and slot types DataTable takes (`TableColumn`, `TableCellSlotProps`, `TableHeaderSlotProps`, `TableToolbarSlotProps`, `TableStateSnapshot`, `TableExposed`, `TableAppliedFilter`, `TableFilterField`, `TableDensity`), so a page can type its columns from the compound it already imports. Their shapes are documented in [`data-table`](data-table.md).

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Common mistakes](#common-mistakes) · [Related](#related) · [API](#api) · [States](#states) · [Accessibility](#accessibility) · [Right-to-left](#right-to-left) · [Responsive](#responsive) · [Internationalization](#internationalization) · [Examples](#examples)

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

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `maxHeight` | `string` | `''` | Max height (CSS length). The viewport scrolls dynamically: horizontal scroll appears automatically when columns overflow the width; vertical scroll appears only when `maxHeight` is set smaller than the content (under a frozen header). |
| `bordered` | `boolean` | `false` | Draw the outer card border around the table. Off by default (the table is typically framed by a surrounding surface); the internal row dividers are unaffected. |
| `density` | `'comfortable' \| 'compact'` | `'comfortable'` | Density of the body cells: `compact` shrinks them to a 36px minimum height with 4px of block padding (48px and 8px when `comfortable`). Set `density` on `Table.Header` for a compact header. |
| `wrapLines` | `boolean` | `false` | Cell text wraps onto several lines instead of truncating. Identifiers stay on one line and truncate: `code`, `kbd`, `samp`, a `dir="ltr"` span (the `TableCellId` value) and code-typography text (`text-label-code-*`). |
| `loading` | `boolean` | `false` | The rows are loading: a loading row shows under the body and the table sets aria-busy. |
| `error` | `string` | `''` | Message of a failed load, shown under the header with a Try again button that emits `retry`. Empty shows the rows. |
| `moreRows` | `boolean` | `false` | More rows exist after the last one: a Load more button under the rows emits `load-more`. |
| `loadingMore` | `boolean` | `false` | The next rows are loading: a loading-more row replaces the Load more button. |
| `emptyTitle` | `string` | `''` | Title shown when the body has no rows and no search narrows it. Empty uses the locale catalog. |
| `emptyDescription` | `string` | `''` | Supporting line under the empty title. |
| `noMatch` | `string` | `''` | Text shown when a search or filter leaves no rows. Empty uses the locale catalog. |
| `filtered` | `boolean` | `false` | The app's search or filter narrows the rows, so an empty body reads as no match. |

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `retry` | `(event: MouseEvent)` |  |
| `load-more` | `(event: MouseEvent)` |  |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The scrollable region: `Table.Caption`, `Table.Header`, `Table.Body`. |
| `title` | — | Title text shown at the start of the toolbar band, fixed above the scroll viewport. |
| `toolbar` | — | Action band above the scroll viewport, end-aligned beside the title. |
| `footer` | — | Footer region rendered below the scroll viewport (`Table.Footer` + `Pagination`), so it never scrolls with the body. |

### Parts

Props, events and slots of each part: [table/api.md](table/api.md).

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

| Key | English source | Override prop |
| --- | --- | --- |
| `listState.loading` / `listState.loadingMore` | `Loading` · `Loading more` | — |
| `listState.errorTitle` / `listState.retry` | `Could not load the list` · `Try again` (the root's `error` message shows under it) | — |
| `listState.emptyTitle` / `listState.noMatch` | `No items` · `No matches` | `emptyTitle`, `noMatch` |
| `listState.loadMore`, `listState.count` | `Load more` · `{count} result` / `{count} results` (spoken) | — |
| `tableHeadCell.sortBy`, `tableSortButton.ascending` / `descending` / `unsorted` | `Sort by` · `Sorted ascending` · `Sorted descending` · `Sort column` | — |
| `tableSearch.placeholder` / `label` / `focusShortcut` | `Search` · `Search the table` · `Focus search` | `placeholder`, `aria-label` |
| `tableExportButton.label`, `tableRefreshButton.label`, `tableLiveButton.label` | `Download CSV` · `Refresh` · `Live` | — |
| `tableCellLink.open` / `openIn` / `openInNewTab` / `copy` | `Open {label}` · `Open {label} in {destination}` · `Open {label} in a new tab` · `Copy {label}` | — |
| `tableCellId.copy` / `copyResource` | `Copy ID` · `Copy {resource} ID` (`resource` fills the blank) | — |
| `tableCellTags.noun` | `tag` / `tags` (plural) | `noun` |
| `tableCellTime.justNow` | `just now` | — |
| `common.newTab` | `(opens in a new tab)`, after an external `TableCellLink` | — |
| `tableCellActions.label` / `labelFor` | `Row actions` · `Actions for {name}` | `name` |

- The list states of a hand-composed `Table` render through `ListState`, so they read the `listState` keys; the `table.*` keys (`Select all rows`, `No data yet`, `Could not load the data`, …) are read by `DataTable` and listed in [`data-table`](data-table.md).
- The strings come from the locale catalog with the locale of the nearest `ConfigProvider`: `TableCellTime` reads them and its `Intl` formatters through `useLocale`, every other part through `useTranslate`. `TableCellStatus` and `TableCellCategory` render only the label the app passes and have no built-in strings.
- Formatting: `TableCellTime` formats with `Intl.DateTimeFormat` and `Intl.RelativeTimeFormat`; `TableCellTags` counts its `+N` overflow with `Intl.PluralRules` through the catalog plural. No other part formats.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the compound API when a cell needs custom content: build the table by hand from `<Table.Header>` / `<Table.Row>` / `<Table.HeadCell>` / `<Table.Cell>`. The result is an ordinary table, the same as the data-driven API, but you control every cell. Otherwise prefer `:data` + `:columns`.

File: `examples/table/default.vue`

### States

#### Loading

Use `loading` while the rows load: it draws the shared loading row under the header and sets `aria-busy` on the table, so the page keeps its header while it waits.

File: `examples/table/loading.vue`

#### Empty

Use `empty-title` and `empty-description` for a composed table with no rows: they render the shared no-data state under the header, in a row of the table body.

File: `examples/table/empty.vue`

#### Error

Use `error` when the load failed: it shows the message with Try again under the header; the table emits `retry` and the app loads the rows again.

File: `examples/table/error.vue`

### Behavior

#### Clickable names

Use `TableCellLink` with `clickable` for a name that opens something on this screen (an editor, a drawer, a picker) rather than an address: it renders the name as a button that reads like the other names, default text with a muted glyph and an underline on hover, and emits `click`; `active` marks the one that is open with `aria-current`. Never `Button variant="link"` for a name in a table: the link colour is for an action inside running text.

File: `examples/table/clickable-names.vue`

### Compositions

#### Cell presets

Use these cell presets for every resource list, here a list of workloads: `TableCellLink` for a name that opens another screen (tooltip names the destination), for a repository with its provider glyph before the name (`icon="az az-github"`, muted and outside the link) and for a domain with its `+N` overflow and a copy button pinned to the end edge, `TableCellId` with a copy button, `TableCellStatus` (one semantic chip per row), `TableCellCategory` (the environment as one neutral chip that never takes a status colour, a dash when there is none), `TableCellTags` showing as many tags as fit, `TableCellTime` (avatar plus relative time counted from the `ConfigProvider`'s fixed `now`, the absolute time on the tooltip and for screen readers) and `TableCellActions` (the row menu named after the row).

File: `examples/table/cell-presets.vue`
