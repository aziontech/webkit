---
name: table
category: data
structure: composition
status: implemented
spec_version: 50
template: 2
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=2053-7649
  node_id: 2053:7649
checksum: b4d6a1f8d616b25f8739e0be718c9b5f5b57bd130608af8c0befcaff01a25965
created: 2026-06-16
last_updated: 2026-12-30
---

# Table — Component Spec

## Purpose

The table's parts and its markup-only root. Compose the anatomy by hand (`Table.Header` / `Table.Body` / `Table.Row` / `Table.HeadCell` / `Table.Cell`): the component owns markup, tokens, accessibility, column sizing (an emphasized principal column), sortable headers, selectable rows and a **freeze system** for sticky columns (an actions column) and a sticky header. The root is light: it frames the scroll viewport, the toolbar band (`title` / `toolbar` slots) and the `footer`, and loads no table engine. For repeated records pass `data` + `columns` to [`data-table`](data-table.md) instead: DataTable renders through these same parts, and the context-aware toolbar parts (`TableSearch`, `TableFilter`, `TableExportButton`, `TableRefreshButton`, `TableLiveButton`) and the cell presets (`TableCellLink`, `TableCellId`, `TableCellStatus`, `TableCellCategory`, `TableCellTags`, `TableCellTime`, `TableCellActions`) go in its slots. Inside a hand-composed `Table` the toolbar parts have no rows to act on.

**What the compound carries.** `@aziontech/ui/table` attaches only the structural parts (`Header`, `Body`, `Footer`, `Caption`, `Row`, `HeadCell`, `Cell`, `SortButton`, `Toolbar`), so a hand-composed table costs what its parts cost. The toolbar controls and the cell presets compose `Tooltip`, `DropdownMenu`, `Popover`, `Input` and `CopyButton`; each is imported from its own entry (`@aziontech/ui/table-search`, `@aziontech/ui/table-cell-status`, …) and is not attached to the compound, so a screen pays only for the ones it renders.

**Cell presets.** Seven presets render the cells every list repeats, each inside a cell (or a DataTable `#cell-<id>` slot): `TableCellLink` (a name or a fact value that opens something, in a cell, a `KeyValueList` or a summary card: an address, a route or, with `clickable`, a drawer, an editor or a picker; it reads as default text, never in the link colour; an optional muted leading glyph (`icon`) for the provider or resource type, a 12 px external mark on an address outside the app only (never on an in-app route), a tooltip naming the destination, default text with an underline on hover only (never at rest, in a table or outside one); optional `+N` overflow through `OverflowCount` and a copy button after the name; with `copyable` in a fact (`<dd>`) the name keeps one line and scrolls sideways under a fade when it does not fit; `href` and a string `to` pass the shared `safeHref` check, so an unsafe scheme (`javascript:`, `data:`, any scheme but `http`, `https`, `mailto`, `tel`) or a protocol-relative `//host` renders the label as plain text with no link, tooltip or external mark), `TableCellId` (an identifier with its copy button), `TableCellStatus` (the row's state as one `StatusIndicator`, a dot and a word, a spinner while `loading`), `TableCellCategory` (which kind a row is, an environment, a type or a tier: one neutral `Tag` that takes no severity, so a category never competes with the row's status colour), `TableCellTags` (as many tags as fit, the rest behind `+N`), `TableCellTime` (avatar of the author plus a relative time that updates every minute, or counts from the nearest `ConfigProvider`'s `now`, the absolute time on the tooltip and for screen readers; with no provider `now`, a server render prints the UTC date and the cell switches to the relative time once mounted, so hydration never mismatches) and `TableCellActions` (the row menu named after the row).

**Types** (declared in `injection-key.ts`, re-exported by `./table`): the column and slot types DataTable takes (`TableColumn`, `TableCellSlotProps`, `TableHeaderSlotProps`, `TableToolbarSlotProps`, `TableStateSnapshot`, `TableExposed`, `TableAppliedFilter`, `TableFilterField`, `TableDensity`), so a page can type its columns from the compound it already imports. Their shapes are documented in [`data-table`](data-table.md).

## When to use

- Use Table for records that share columns when you compose the rows by hand; for any console list of resources people scan, sort and act on, pass `data` + `columns` to DataTable, which renders through these parts.
- A small, static table, or one whose cells need a layout the column model cannot express: compose `Table.Header` / `Table.Row` / `Table.Cell` by hand. The root loads no engine.
- The parts of a DataTable: the toolbar controls and cell presets go in its slots, each imported from its own entry (`@aziontech/ui/table-search`, `@aziontech/ui/table-cell-status`).

## When NOT to use

- Repeated records with sorting, selection, paging, filtering, virtual rows or tree rows: use `data-table` (`data` + `columns`).
- People edit many cells of many records in place, spreadsheet-style: use `data-grid`.
- A short list of same-field rows added and removed inside a form (environment variables, headers): use `attribute-editor`.
- A short titled preview of a longer listing on a marketing page: use `listing-table-section`.
- A feature-by-feature comparison of Azion with a competitor: use `competitor-comparison-section`.
- Rows of mixed content (media, title, description, actions) that do not share columns: use `item`.
- A grid of selectable cards or options: use `radio-group` with `variant="card"`.
- The same records as a grid of cards: use `card-list` (same collection, card layout).

## Related

- `data-table`: the data-driven table (`data` + `columns`, TanStack engine) that renders through these parts.
- `data-grid`: the editable, spreadsheet-like grid; a separate grid (`role="grid"`, one roving tab stop, in-cell editors) that shares these tokens, not built on these parts.
- `pagination`: the page strip; put it in a `Table.Footer` in the `footer` slot.
- `empty-state`: compose it in a full-width row when a hand-composed table has no rows.
- `item`: list rows without a column structure.
- `listing-table-section`: marketing section that composes a DataTable for a linked preview of a list.

## Best practices

- Mark the row-actions cell `type="action"` with `frozen="end"` so it pins to the trailing edge, and give the principal cell `principal` (or `grow="2"`).
- Name the table: a `Table.Caption` labels it (`aria-labelledby`), or pass `aria-label` on the root.
- Draw a category (an environment, a type, a tier) with `TableCellCategory`, never a coloured `Tag`: one status chip per row, and the category stays neutral.
- Give `TableCellTime` dates from your data. Where the text must not depend on when it renders (an example, a test, a server render the browser hydrates), set `now` on the app's `ConfigProvider` and count sample dates back from that constant; never build them from `Date.now()` / `new Date()` in setup.
- When only a few parts are used, import the root alone from `table-root` and each part from its own entry (`import TableRow from '@aziontech/ui/table-row'`): the tree-shaking path.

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
        <!-- Pagination goes here; rendered below the scroll viewport, so it never scrolls -->
      </Table.Footer>
    </template>
  </Table>
</template>
```

**Docs tag and page JSON** (rule `azion-ui-content-channels`). `DocMarkdown` renders a docs page's Markdown pipe table as this `Table` (`Table.Header`, `Table.Row`, `Table.HeadCell`, `Table.Body`, `Table.Cell`; bordered, lines wrapping, alignment from `:---:` / `---:`, inline Markdown in cells) in an async chunk, so it looks like an app table. The site uses `listing-table-section`. Sorting, toolbars, cell presets and `DataTable` stay Vue.

## Sub-components

<!-- Each sub-component lives in its own folder under the root.
     The shared injection-key.ts sits one directory up from each sub-component.
     Per-sub-component props/events are listed here (the root Props/Events/Slots tables
     below describe ONLY the root Table element).
     Compound API: index.ts (Object.assign; vue-tsc emits the adjacent index.d.ts at publish time) attaches the structural sub-components
     (header through toolbar below) to the root as `Table.Header` / `Table.Row` / `Table.Cell` / … (PascalCase root required).
     The toolbar controls and cell presets (table-search through table-cell-actions) are companion parts: standalone
     imports only, not attached, so a hand-composed table pays only for the ones it renders.
     No per-component package.json — the root packages/ui/package.json#exports map points each
     public path directly at its source file. See `contributing/rules/compound-api.md`. -->

Part: [Table: structure and toolbar parts](table/parts.md), the header, body, rows, cells, sort button and toolbar controls with their props, events and geometry. Open it when you change one of them.
Part: [Table: cell presets](table/cell-presets.md), the seven `TableCell*` presets with their props and behaviour. Open it when you change one of them.

`./table` also exports `useTableContext` and the `TableContext` type (`CODE_QUALITY.md` § 3.5), so an app can write its own context-aware toolbar part; the composable throws outside a `Table` or `DataTable`. Every part carries `data-slot` with its own name (`table-row`, `table-cell`, `table-export-button`, …) placed before the attribute spread, so a name the app passes wins.

The three toolbar controls `TableExportButton`, `TableRefreshButton` and `TableLiveButton` take `disabled` and `disabledReason` (`CODE_QUALITY.md` § 3.9): with `disabledReason` set on a control its app disabled, it stays focusable (`aria-disabled`) and carries the reason as its `title`, through the `disabledReason` of the `IconButton` or `Button` it renders. A control disabled only by the table loading carries no reason.

## Props

<!-- Root Table element only. Sub-component props are listed in the Sub-components section. -->

| Prop | Type | Default | Required | JSDoc |
| --- | --- | --- | --- | --- |
| `maxHeight` | `string` | `''` | false | Max height (CSS length). The viewport scrolls dynamically: horizontal scroll appears automatically when columns overflow the width; vertical scroll appears only when `maxHeight` is set smaller than the content (under a frozen header). |
| `bordered` | `boolean` | `false` | false | Draw the outer card border around the table. Off by default (the table is typically framed by a surrounding surface); the internal row dividers are unaffected. |
| `density` | `'comfortable' \| 'compact'` | `'comfortable'` | false | Density of the body cells: `compact` shrinks them to a 36px minimum height with 4px of block padding (48px and 8px when `comfortable`). Set `density` on `Table.Header` for a compact header. |
| `wrapLines` | `boolean` | `false` | false | Cell text wraps onto several lines instead of truncating. Identifiers stay on one line and truncate: `code`, `kbd`, `samp`, a `dir="ltr"` span (the `TableCellId` value) and code-typography text (`text-label-code-*`). |
| `loading` | `boolean` | `false` | false | The rows are loading: a loading row shows under the body and the table sets aria-busy. |
| `error` | `string` | `''` | false | Message of a failed load, shown under the header with a Try again button that emits `retry`. Empty shows the rows. |
| `moreRows` | `boolean` | `false` | false | More rows exist after the last one: a Load more button under the rows emits `load-more`. |
| `loadingMore` | `boolean` | `false` | false | The next rows are loading: a loading-more row replaces the Load more button. |
| `emptyTitle` | `string` | `''` | false | Title shown when the body has no rows and no search narrows it. Empty uses the locale catalog. |
| `emptyDescription` | `string` | `''` | false | Supporting line under the empty title. |
| `noMatch` | `string` | `''` | false | Text shown when a search or filter leaves no rows. Empty uses the locale catalog. |
| `filtered` | `boolean` | `false` | false | The app's search or filter narrows the rows, so an empty body reads as no match. |

## Events

| Event | Payload | Description |
| --- | --- | --- |
| `retry` | `(event: MouseEvent)` | Try again in the failed state was pressed; the app repeats the failed load. |
| `load-more` | `(event: MouseEvent)` | Load more under the rows was pressed; the app loads the next rows. |

Sort comes from `Table.HeadCell` (`sort`) and row clicks fall through on `Table.Row`.

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The scrollable region: `Table.Caption`, `Table.Header`, `Table.Body`. |
| `title` | — | Title text shown at the start of the toolbar band, fixed above the scroll viewport. |
| `toolbar` | — | Action band above the scroll viewport, end-aligned beside the title. |
| `footer` | — | Footer region rendered below the scroll viewport (`Table.Footer` + `Pagination`), so it never scrolls with the body. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `selected`
- The viewport is always a scroll container (`overflow: auto`): horizontal scroll is automatic when columns overflow; vertical scroll engages only when `maxHeight` constrains the content.
- `data-frozen` on TableHeader (`true`), TableHeadCell / TableCell (`start` | `end`), and TableRow (`true`). A frozen head/body cell draws a CSS-only gradient just outside its inner edge (`from-transparent` to `var(--table-row-bg)`, the row's published fill, so it matches hover and selected rows) that masks, never tints, the content scrolling under it: `frozen=start` fades on the right, `frozen=end` on the left.
- Scroll cue: the scroll viewport sits in a `__scroll` frame that sets `data-overflow-start` / `data-overflow-end` from the scroll position (re-measured on scroll and on resize). While content is hidden past an inline edge, an `aria-hidden` gradient as wide as the hidden distance (at most 24 px, none when 4 px or less, so it never sits over text that is otherwise in view) (`__fade-start` / `__fade-end`, `from-transparent` to `var(--bg-surface)`, pointer events off) covers that edge of the viewport, so a phone shows that columns continue; it follows the inline direction under `dir="rtl"`, has no motion, and keeps its gradient under forced colors (fading to `Canvas`). When columns are frozen on the end edge the frame draws no `__fade-end`: each frozen end cell draws the cue itself, as wide as the hidden distance (an `aria-hidden` `table-frozen-cue` span at the cell's inline start, whose width is written on the span itself, so a sideways scroll restyles only the cues and never the whole table) and in its row's fill (`--table-row-bg`), so a selected or hovered row shows no surface-coloured band. A frozen cell also draws the row rule under itself (a `--border-default` box shadow on the rule's pixels), so the rule runs unbroken under a frozen column when a row's height is fractional. The start cue sits below frozen cells and the sticky header (`z-5`). Frozen columns never hide what scrolls under them: the viewport's inline scroll padding is as wide as the columns frozen on each edge (measured with the scroll edges), so a control that gets keyboard focus or is scrolled into view lands beside a frozen column, never under it (WCAG 2.4.11).
- `data-movable` on a TableHeadCell that draws the grip. While DataTable moves a column it sets `data-column-dragging` on the lifted column's head and body cells (raised surface, a `var(--border-default)` line and a soft shadow on each side and none above or below, so the cells of the column read as one sheet, above its neighbours) and `data-column-shift` on the cells that slide to make room; both are set and cleared by the drag, never by a prop.
- `data-state` on TableRow: `selected` | `unselected`; `data-selected` mirrors the `selected` prop; `aria-selected` set when selected.
- `data-type` on TableHeadCell (`default` | `checkbox` | `action` | `slot`) and TableCell (`default` | `checkbox` | `action`).
- `data-row-end` on a head cell (set by DataTable on its last resizable column): while the scroll frame has neither `data-overflow-start` nor `data-overflow-end`, the cell hides its resize handle, because that edge is the table's own edge and cannot move without leaving a gap. `data-narrow-row-end` does the same below `sm`, on the last column shown there.
- `data-align` on head/body cells: `start` | `center` | `end`. A sortable `end` head cell puts its sort button right before the label and the pair on the cell's end edge, so the label lines up with the figures under it and the button stays beside it, never at the cell's far start.
- `data-grow` on head/body cells: `1` | `2` | `3` (flex weight).
- `data-sortable` and `data-sort` (`none` | `ascending` | `descending`) on TableHeadCell; `aria-sort` mirrors `data-sort`.
- `data-sort` (`none` | `ascending` | `descending`) on TableSortButton.
- `data-clickable` on TableCell mirrors the `clickable` prop.
- Density and wrapping: `data-density="compact"` on the root shrinks the body cells to a 36px minimum height with 4px of block padding (the header shrinks to the same 36px through `Table.Header density="compact"`); `data-wrap` lets cell text (and any `.truncate` inside a cell) wrap, except identifiers: `code`, `kbd`, `samp`, `[dir=ltr]` and `text-label-code-*` elements, and any `.truncate` inside them, keep `white-space: nowrap`, so a token such as `p-(--spacing-2xl)` or an ID never splits at a hyphen; they truncate instead. A compact header is `Table.Header density="compact"`.
- List states (`CODE_QUALITY.md` § 3.7): while the app sets any of `loading`, `error`, `moreRows`, `loadingMore`, `emptyTitle`, `emptyDescription`, `noMatch` or `filtered`, `Table.Body` renders one more row (`data-slot="table-body-state"`, one cell, sticky to the start edge) in a second `tbody` right after its rows, so the rows' own `tbody` keeps a plain last-child rule that a virtual scroll does not restyle holding the shared `ListState` (`size="medium"`, testid `table-body__state`). It shows the loading row, the failed state with Try again (`retry`), the no-data state (`emptyTitle`, `emptyDescription`) or the no-match state (`noMatch`, when `filtered`) while the body has no rows, and Load more (`load-more`) or the loading-more row after the rows; otherwise the row is `hidden`. The body counts its rendered rows through the shared `countRenderedNodes`, and `ListState` announces each change through the page's one live region. With none of these props set, the body renders no state row. `loading` and `loadingMore` set `aria-busy` on the `table` and the toolbar controls read `loading`.
- Sortable header: the sort glyph is always visible, on every device (`az-chevrons-up-down` muted while unsorted, the direction glyph once sorted); under the pointer a sortable head cell takes `var(--bg-hover)` over its own surface and `var(--text-default)`. Tapping or clicking anywhere on the header sorts it.

## Motion & Animations

| Trigger | Animation / Transition | Token | Reduced-motion fallback |
| --- | --- | --- | --- |
| row hover / selected | `transition-colors duration-moderate-01 ease-productive-entrance` | inline | `motion-reduce:transition-none` |
| sortable header hover | `transition-colors duration-moderate-01 ease-out` | inline | `motion-reduce:transition-none` |
| grip hover | `transition-colors duration-moderate-01 ease-out` | inline | `motion-reduce:transition-none` |
| column slide while a column moves | `transition-transform duration-moderate-01 ease-productive-entrance` | inline | `motion-reduce:transition-none` |
| live dot (`TableLiveButton`, live) | `animate-status-pulse` | inline | `motion-reduce:animate-none` |

The root itself is static. `TableFilter` animates through the `FilterMenu` or `PropertyFilter` it hosts (owned by those specs); DataTable's own motion (body enter, row drag) is in [`data-table`](data-table.md).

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
| divider of a selected row | `var(--border-mark)` |
| divider width | `var(--border-width-default)` |
| cell padding x | `var(--spacing-sm)` |
| gap | `var(--spacing-xs)` |
| shape (cells / surface) | `var(--shape-control)` |
| shape (sort button) | `var(--shape-button)` |
| ring | `var(--ring-color)` |

## Theme gaps

_None._

## Accessibility (WCAG 2.2 AA)

- Visible focus: the sort button is an `IconButton` with `focus-ring-offset`, a link cell draws `focus-ring`, and other interactive cell content keeps its own focus ring.
- Keyboard map: `Tab` focuses the sort button of each sortable column (one tab stop per column, as in the APG sortable table: the header cell itself is not focusable and carries `aria-sort`) and interactive cell content; `Enter`/`Space` on the sort button moves the sort one step (ascending, descending, then unsorted); on a movable column `Tab` reaches the grip before the sort button, and `Arrow Left` / `Arrow Right` (inline start / inline end, so they swap under `rtl`) and `Home` / `End` on it ask to move the column (`move-keydown`); the width buttons of a DataTable header share one tab stop, and `Arrow Left` / `Arrow Right` / `Home` / `End` move between them; row click is mouse/touch (no keyboard trap). Body rows are not focusable, so `row-click` is never the only way to open a record: the principal column carries a real link or button (`TableCellLink`, or the `cell-<id>` slot with an anchor, as the Default example does), which keyboard and screen-reader users reach instead (WCAG 2.1.1).
- Focus in sight: a frozen header pads the scroll of its region by its own height, and a control reached by keyboard scrolls clear of the frozen columns (WCAG 2.4.11).
- ARIA and markup (`CODE_QUALITY.md` § 3.10): the parts are native table elements. The grid element inside the scroll viewport (testid `<testid>__table`) is a `table`, not the root: the root also holds the toolbar band, the focusable scroll viewport and the footer, none of which may sit inside a `table`. Every `aria-*` attribute passed to `Table` (`aria-label`, `aria-labelledby`, `aria-describedby`…) is forwarded to that element; every other attribute stays on the root. `table-caption` is a `caption` that names the table, and the `table` also takes `aria-labelledby` to it unless the consumer names it with `aria-label`/`aria-labelledby`. The default slot is the table's content, so it holds `TableCaption`, `TableHeader` and `TableBody` only; anything else goes in `footer` or around the `Table`. `table-header` is a `thead`, `table-body` a `tbody`, `table-row` a `tr`, `table-head-cell` a `th` with `aria-sort` when sortable, `table-cell` a `td`; `table-footer` stays a `div` (it hosts pagination or an action, not rows); selected rows set `aria-selected`. Every part keeps `display: flex` on its native element, so column sizing, the sticky header, frozen columns and stacked rows still work.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including muted header text.
- `motion-reduce:transition-none motion-reduce:transform-none` on animated states.
- Pause, Stop, Hide (WCAG 2.2.2): the `TableLiveButton` dot pulses while the live tail runs, an essential status signal that stops with the stream, so it takes `animate-status-pulse` (the catalog's status pulse, not Skeleton's `animate-pulse`); the same button stops it, and `motion-reduce:animate-none` keeps it still.
- Cut-off text: hovering a `truncate` (or `line-clamp-2`) element inside a body or header cell opens a tooltip (`role="tooltip"`, testid `<testid>__truncated__panel`, wired to the text with `aria-describedby`) with its full text after 200 ms, only when the text is cut off; an element inside a preset's own enabled tooltip (`TableCellLink`'s "Open …") is left to it. One shared tooltip per table, loaded on the first such hover. Touch reads the full value on the record's page or with `wrap-lines`. The consumer adds no `title` or `Tooltip` for the same text (WCAG 1.4.13: dismissible with `Esc`, hoverable, persistent).
- Touch target: the sort button and the row action control are small `IconButton`s (28 px) with a 44 px hit area on a coarse pointer. Nothing covers the sort button's hit area: on a coarse pointer a compact header cell grows to 44 px (36 px on a fine pointer), and a sortable resizable column pads its trailing edge to `--spacing-md`, so the 8 px resize handle sits beside the hit area instead of over it and stays reachable. A `TableCellLink` link keeps its text height; a hidden `data-slot="touch-target"` span inside the anchor makes its hit area at least 24 px tall (WCAG 2.5.8), and at least 44 × 44 px on a coarse pointer (a short label such as a folder name grows sideways too), without moving the text. A blocked or plain label has no hit area. The grip is 24×24 px (WCAG 2.5.8) and starts where the 24 px width divider of the column before it ends; it is a mouse and keyboard control and is hidden on a coarse pointer.
- Filter names: `TableFilter` hosts `FilterMenu` (its trigger counts the applied fields in its name) or `PropertyFilter` (a combobox named by `title`); see their specs.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `listState.loading` / `listState.loadingMore` | `Loading` · `Loading more` | — |
| `listState.errorTitle` / `listState.retry` | `Could not load the list` · `Try again` (the root's `error` message shows under it) | — |
| `listState.emptyTitle` / `listState.noMatch` | `No items` · `No matches` | `emptyTitle`, `noMatch` |
| `listState.loadMore`, `listState.count` | `Load more` · `{count} result` / `{count} results` (spoken) | — |
| `tableHeadCell.resize`, `tableHeadCell.moveHint`, `tableHeadCell.resizeHint` | `Column width` · `Drag, click for the move menu, or press Arrow Left or Arrow Right to move.` · `Press Arrow Left or Arrow Right for another column.` | — |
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

## Right-to-left

- Layout: logical utilities only (`start-` / `end-`, `ps-` / `pe-`, `text-start`); frozen columns pin to the inline start and end edges and the scroll cue sits on the inline edges, so `frozen="end"` pins to the left under `dir="rtl"`.
- Icons: the external mark of `TableCellLink` and the sort glyph do not mirror; a directional glyph passed as `icon` mirrors through the shared directional set, never `rtl:rotate-180`.
- Keyboard: the sort button takes `Enter` / `Space` only; no arrow keys, so nothing changes under `rtl`.
- User data: `TableCellId` wraps the identifier in `dir="ltr"`; `TableCellTags` gives each tag text `dir="auto"`; `TableCellTime` gives its relative time `dir="auto"`; `TableCellCategory` gives the label text `dir="auto"`, since a category such as an environment name is often the app's data.

## Responsive

- Container queries: the root is `@container/table`; the toolbar wraps, and below `@md` of the table the `toolbar` slot moves under the title and starts at the start edge. `Table.Toolbar` wraps its controls.
- Narrow (≤ 640 px or a narrow container): the grid keeps its columns and scrolls sideways, with the scroll cue on the edge that hides columns; cell presets truncate their label unless `wrapLines` (the root's or `TableCellLink`'s) lets them wrap.
- Overscroll: the scroller holds only an axis it can scroll. A vertical swipe that starts on the table scrolls the page; a table with `maxHeight` holds its own vertical axis only while nothing around it scrolls.
- Touch: the sort button and the row action control are small `IconButton`s (28 px) with a 44 px hit area on a coarse pointer; a `TableCellLink` gets a hit area of at least 44 × 44 px on a coarse pointer. The sort button shows on every sortable column on a coarse pointer, and on hover, focus and the sorted column on a fine pointer; tapping it, or anywhere in a sortable header cell, sorts.
- Reflow: a data table is the WCAG 1.4.10 exception for two-dimensional content: the viewport scrolls horizontally inside the table, never the page.

## Performance

- Bundle budget: one `.size-limit.json` entry per public entry: `table` (the compound with its structural parts), `table-root` and each part and preset on its own (`table-cell-category` composes `tag`). The compound attaches no companion part, so a hand-composed table pays only for the presets it imports.
- Runtime budget: none of its own: the root loads no engine; the `table-*` scenarios of `perf-budgets.json` measure the rows through `data-table`.
- Heavy parts: none. `TableCellTags` measures with one shared `ResizeObserver` for every mounted cell; no virtualization library.

## Examples

This component has no `type`/`size` on its root, so the canonical Types/Sizes examples do not apply. The data-driven scenarios live under [`data-table`](data-table.md).

- Default: the compound dot-notation form built by hand (`<Table.Header>` / `<Table.Row>` / `<Table.HeadCell>` / `<Table.Body>` / `<Table.Cell>`); justified as the baseline of the hand-composed API.
- Cell Presets: every preset in one table (link with destination, domain with `+N` and copy, ID, status, category, tags, last modified, actions), inside a `ConfigProvider` whose fixed `now` the sample dates count back from, so the relative times read the same on every render; justified because the presets are the shared cell vocabulary every list uses.
- Clickable Names: names that open something on the screen (`TableCellLink` `clickable`, `active` on the open one); justified because a name that opens a drawer or an editor is as common as one that opens an address, and without it agents drew those names in the link colour.
- Empty: a composed table with no rows and `empty-title` / `empty-description`; justified because the list states are part of the contract (`CODE_QUALITY.md` § 3.7) and a composed table shows them only when the app sets them.
- Loading: a composed table whose rows are loading (`loading`): the shared loading row under the header and `aria-busy`; justified because loading is a state of the list contract (`CODE_QUALITY.md` § 3.7).
- Error: a failed load with Try again (`error`, `@retry`) that loads the rows; justified for the same reason, and because it shows the one event a composed table's app must answer.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
