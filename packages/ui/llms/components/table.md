# Table

> The table's parts and its markup-only root. Compose the anatomy by hand (`Table.Header` / `Table.Body` / `Table.Row` / `Table.HeadCell` / `Table.Cell`): the component owns markup, tokens, accessibility, column sizing (an emphasized principal column), sortable headers, selectable rows and a **freeze system** for sticky columns (an actions column) and a sticky header. The root is light: it frames the scroll viewport, the toolbar band (`title` / `toolbar` slots) and the `footer`, and loads no table engine. For repeated records pass `data` + `columns` to [`data-table`](data-table.md) instead: DataTable renders through these same parts, and the context-aware toolbar parts (`TableSearch`, `TableFilter`, `TableExportButton`, `TableRefreshButton`, `TableLiveButton`) and the cell presets (`TableCellLink`, `TableCellId`, `TableCellStatus`, `TableCellCategory`, `TableCellTags`, `TableCellTime`, `TableCellActions`) go in its slots. Inside a hand-composed `Table` the toolbar parts have no rows to act on. **What the compound carries.** `@aziontech/ui/table` attaches only the structural parts (`Header`, `Body`, `Footer`, `Caption`, `Row`, `HeadCell`, `Cell`, `SortButton`, `Toolbar`), so a hand-composed table costs what its parts cost. The toolbar controls and the cell presets compose `Tooltip`, `DropdownMenu`, `Popover`, `Input` and `CopyButton`; each is imported from its own entry (`@aziontech/ui/table-search`, `@aziontech/ui/table-cell-status`, …) and is not attached to the compound, so a screen pays only for the ones it renders. **Cell presets.** Seven presets render the cells every list repeats, each inside a cell (or a DataTable `#cell-<id>` slot): `TableCellLink` (a name that leaves the screen: an optional muted leading glyph (`icon`) for the provider or resource type, a 12 px external mark on an address outside the app only (never on an in-app route), a tooltip naming the destination, underline on hover; optional `+N` overflow through `OverflowCount` and a copy button pinned to the end edge; `href` and a string `to` pass the shared `safeHref` check, so an unsafe scheme (`javascript:`, `data:`, any scheme but `http`, `https`, `mailto`, `tel`) or a protocol-relative `//host` renders the label as plain text with no link, tooltip or external mark), `TableCellId` (an identifier with its copy button), `TableCellStatus` (one semantic `Tag`), `TableCellCategory` (which kind a row is, an environment, a type or a tier: one neutral `Tag` that takes no severity, so a category never competes with the row's status colour), `TableCellTags` (as many tags as fit, the rest behind `+N`), `TableCellTime` (avatar of the author plus a relative time that updates every minute, or counts from the nearest `ConfigProvider`'s `now`, the absolute time on the tooltip and for screen readers; with no provider `now`, a server render prints the UTC date and the cell switches to the relative time once mounted, so hydration never mismatches) and `TableCellActions` (the row menu named after the row). **Types** (declared in `injection-key.ts`, re-exported by `./table`): the column and slot types DataTable takes (`TableColumn`, `TableCellSlotProps`, `TableHeaderSlotProps`, `TableToolbarSlotProps`, `TableStateSnapshot`, `TableExposed`, `TableAppliedFilter`, `TableFilterField`, `TableDensity`), so a page can type its columns from the compound it already imports. Their shapes are documented in [`data-table`](data-table.md).

- Import: `import TableRoot from '@aziontech/ui/table-root'`
- Compound import (dot notation, not tree-shakeable): `import Table from '@aziontech/ui/table'`
- Category: data · Surface: app · Structure: composition
- API as JSON: [table.json](table.json)

## When to use

- Use Table for records that share columns when you compose the rows by hand; for any console list of resources people scan, sort and act on, pass `data` + `columns` to DataTable, which renders through these parts.
- A small, static table, or one whose cells need a layout the column model cannot express: compose `Table.Header` / `Table.Row` / `Table.Cell` by hand. The root loads no engine.
- The parts of a DataTable: the toolbar controls and cell presets go in its slots, each imported from its own entry (`@aziontech/ui/table-search`, `@aziontech/ui/table-cell-status`).
- Use Table for read-and-act content; for repeated records pass `data` + `columns` to `data-table`, and when people edit cells in place use `data-grid`.

## Do

- Compose `Table` by hand only for small, static tables; for repeated data use `data-table`, which renders through these parts.
- Mark the row-actions cell `type="action"` with `frozen="end"` so it pins to the trailing edge, and give the principal cell `principal` (or `grow="2"`).
- Name the table: a `Table.Caption` labels it (`aria-labelledby`), or pass `aria-label` on the root.
- Draw a category (an environment, a type, a tier) with `TableCellCategory`, never a coloured `Tag`: one status chip per row, and the category stays neutral.
- Give `TableCellTime` dates from your data. Where the text must not depend on when it renders (an example, a test, a server render the browser hydrates), set `now` on the app's `ConfigProvider` and count sample dates back from that constant; never build them from `Date.now()` / `new Date()` in setup.
- Import the root alone from `table-root`, or each part from its own entry (`table-row`), when only a few parts are used.

## Don’t

- Repeated records with sorting, selection, paging, filtering, virtual rows or tree rows → use `data-table` (`data` + `columns`).
- People edit many cells of many records in place, spreadsheet-style → use `data-grid`.
- A short list of same-field rows added and removed inside a form (environment variables, headers) → use `attribute-editor`.
- A short titled preview of a longer listing on a marketing page → use `listing-table-section`.
- A feature-by-feature comparison of Azion with a competitor → use `competitor-comparison-section`.
- Rows of mixed content (media, title, description, actions) that do not share columns → use `item`.
- A grid of selectable cards or options → use `radio-group` with `type="card"`.
- The same records as a grid of cards → use `card-list` (same collection, card layout).
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [data-table](data-table.md) — the data-driven table (`data` + `columns`, TanStack engine) that renders through these parts.
- [data-grid](data-grid.md) — the editable, spreadsheet-like grid; a separate grid (`role="grid"`, one roving tab stop, in-cell editors) that shares these tokens, not built on these parts.
- [pagination](pagination.md) — the page strip; put it in a `Table.Footer` in the `footer` slot.
- [empty-state](empty-state.md) — compose it in a full-width row when a hand-composed table has no rows.
- [item](item.md) — list rows without a column structure.
- [listing-table-section](listing-table-section.md) — marketing section that composes a DataTable for a linked preview of a list.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `maxHeight` | `string` | `''` | false | Max height (CSS length). The viewport scrolls dynamically: horizontal scroll appears automatically when columns overflow the width; vertical scroll appears only when `maxHeight` is set smaller than the content (under a frozen header). |
| `bordered` | `boolean` | `false` | false | Draw the outer card border around the table. Off by default (the table is typically framed by a surrounding surface); the internal row dividers are unaffected. |
| `density` | `'comfortable' \| 'compact'` | `'comfortable'` | false | Density of the body cells: `compact` shrinks their height and padding. Set `density` on `Table.Header` too for a compact header. |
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

| Event | Payload | Notes |
| --- | --- | --- |
| `retry` | `(event: MouseEvent)` |  |
| `load-more` | `(event: MouseEvent)` |  |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The scrollable region: `Table.Caption`, `Table.Header`, `Table.Body`. |
| `title` | — | Title text shown at the start of the toolbar band, fixed above the scroll viewport. |
| `toolbar` | — | Action band above the scroll viewport, end-aligned beside the title. |
| `footer` | — | Footer region rendered below the scroll viewport (`Table.Footer` + `Pagination`), so it never scrolls with the body. |

## Sub-component imports

- `@aziontech/ui/table-header`
- `@aziontech/ui/table-body`
- `@aziontech/ui/table-footer`
- `@aziontech/ui/table-caption`
- `@aziontech/ui/table-row`
- `@aziontech/ui/table-head-cell`
- `@aziontech/ui/table-cell`
- `@aziontech/ui/table-cell-status`
- `@aziontech/ui/table-cell-category`
- `@aziontech/ui/table-cell-link`
- `@aziontech/ui/table-cell-id`
- `@aziontech/ui/table-cell-time`
- `@aziontech/ui/table-cell-tags`
- `@aziontech/ui/table-cell-actions`
- `@aziontech/ui/table-sort-button`
- `@aziontech/ui/table-toolbar`
- `@aziontech/ui/table-search`
- `@aziontech/ui/table-filter`
- `@aziontech/ui/table-export-button`
- `@aziontech/ui/table-refresh-button`
- `@aziontech/ui/table-live-button`

## Sub-components

- `table-header/table-header.vue` — `thead` header band. Props `frozen?: boolean` → sticky top within the scroll container; `density?: 'comfortable' | 'compact'` (default `undefined`) → `compact` shrinks the header cells' height and padding (published to the head cells through the row-group context, so the consumer sets it once on the header); DataTable passes its own `density`.
- `table-body/table-body.vue` — `tbody` body band.
- `table-footer/table-footer.vue` — footer band below the viewport, outside the `table` element (hosts the Pagination); muted text.
- `table-caption/table-caption.vue` — caption / title line that names the table (`aria-labelledby`); `text-label-sm` muted.
- `table-row/table-row.vue` — `tr`, flex container. Props `selected?: boolean`, `frozen?: boolean`. Forwards native listeners (e.g. `@click`) to its root via attribute fallthrough. Bottom divider `var(--border-width-default)` / `var(--border-default)`; hover `var(--bg-canvas)`; selected `var(--bg-selected)`. The row publishes its resolved background as the `--table-row-bg` custom property so frozen cells (and their edge fade) track the row hover/selected color instead of drifting against it.
- `table-head-cell/table-head-cell.vue` — `th`, height 44px. Props `type?: 'default' | 'checkbox' | 'action' | 'slot'` (`checkbox`/`action` are 40px fixed-width so the header aligns with the body's checkbox/action cells), `sortable?: boolean`, `sortDirection?: 'none' | 'ascending' | 'descending'`, `align?: 'start' | 'center' | 'end'`, `grow?: 1 | 2 | 3` (flex weight), `principal?: boolean` (defaults the weight to `grow: 2` when `grow` is unset — the principal/emphasized column), `frozen?: 'start' | 'end'`. Emits `sort: [direction: 'none' | 'ascending' | 'descending']`, the next state of a three-step cycle: unsorted → ascending → descending → unsorted (`none` asks to clear the sort, so a sort is never one-way). Renders `table-sort-button` when `sortable`; the header cell itself is not a tab stop (a pointer click anywhere on it still toggles the sort), and the button is named with the column through `aria-labelledby` (`tableHeadCell.sortBy` + the header text: `Sort by Name`), so the direction is read from the header's `aria-sort`. When `resizable`, renders a drag-to-resize handle on the right edge (`resizing` reflects the active drag; `resizeHandler` is the pointer handler DataTable supplies). `resizing` and `resizeHandler` are internal plumbing DataTable passes to its own head cells; they are not part of the composition API (a composed table resizes nothing).
- `table-cell/table-cell.vue` — `td`, min height 48px. Props `type?: 'default' | 'checkbox' | 'action'`, `align?: 'start' | 'center' | 'end'`, `grow?: 1 | 2 | 3`, `principal?: boolean` (defaults the weight to `grow: 2` when `grow` is unset — the principal/emphasized column), `frozen?: 'start' | 'end'`, `clickable?: boolean` (underlines the cell text). Cell text stays on one line and truncates, unless the root sets `wrapLines`. A cell is never wider than the table itself (`max-w-[100cqi]` against the `@container/table` root), so one value longer than the visible table ends in an ellipsis inside the frame instead of widening the table past it; the cap never binds while the value fits, so other columns keep their widths. A principal cell (and its header cell, which carry `data-principal`) is capped tighter, at `max(var(--size-48), 50cqi)`: a long name, event or host truncates there instead of widening every row, so the columns after it stay in view when they would otherwise fit; a short principal value keeps its own width. The consumer keeps the full value available on the truncated element (a `title`, as the version-detail tables do). A `grow` column carries a fixed, content-independent flex basis (`flex: <grow> 0 5rem`) identical to its header cell, so the column resolves to the same width in the header and in every body row; when the table overflows it shrinks to that minimum and the viewport scrolls horizontally — instead of each row sizing the column to its own content, which misaligned the header from the body. A `width` column overrides the basis with a fixed pixel width; a `minWidth` column is measured and pinned to one resolved width (the larger of that floor and the widest of its header and rendered cells), so it reserves nothing it is not using and never truncates the chip inside it. Content (avatar, tag, icon, description, copy, "+99") is composed by the consumer via the default slot using existing primitives.
- `table-sort-button/table-sort-button.vue` — sort control used inside `table-head-cell`, rendered as the Azion UI `IconButton` (`variant="ghost"`, `size="small"` → 28×28) so size, padding, and alignment match the design system. Prop `sortDirection?: 'none' | 'ascending' | 'descending'` (the same name as `table-head-cell`). Emits `sort: [direction: 'none' | 'ascending' | 'descending']` (the same event and the same three-step cycle as `table-head-cell`). To hide it while keeping its space, pass `class="invisible"`. Glyphs via `az az-sort` (none) / `az az-arrow-up-wide-narrow` (ascending) / `az az-arrow-down-wide-narrow` (descending). Attributes (`aria-labelledby`, `class`) are forwarded to the `IconButton`; its own label (`Sort column`, `Sorted ascending`, `Sorted descending`) applies only when nothing names it.
- `table-toolbar/table-toolbar.vue` — flex container (end-aligned) for toolbar actions placed in the `toolbar` slot; injects the table context for its testId.
- `table-search/table-search.vue` — Use TableSearch for one free-text search over the table's rows. A context-aware search input. Reads and drives the TanStack `globalFilter` of the enclosing DataTable through the injected context, so it needs no wiring. `v-model` (`string`, default `undefined`, emits `update:modelValue`) holds the search text: a bound value filters the rows from the first render and every change the field or `clearFilters()` makes is written back. Props `placeholder?: string` (default `''`; empty uses the locale catalog, `Search` in English) and `ariaLabel?: string` (default `''`; empty uses `tableSearch.label`, `Search the table`), so the field is never named only by its placeholder. While mounted it registers `/` with `useShortcuts` (listed as `tableSearch.focusShortcut`, Focus search): the key focuses the field from anywhere on the page except while typing in another field, with a modifier held, or from inside a modal layer that does not hold the search (the console keyboard standard). Rendered outside a DataTable it has no rows to search and warns once in the console.
- `table-filter/table-filter.vue` — Use TableFilter only as the toolbar slot that hosts FilterMenu (`type="menu"`) or PropertyFilter (`type="property"`) wired to the table; it is not a third filter. `type?: 'menu' | 'property'` (default `'menu'`) picks the host by data shape: `menu` renders [`FilterMenu`](filter-menu.md) (facets picked from known values; `select`, `multi-select` and `date` fields) and `property` renders [`PropertyFilter`](property-filter.md) (typed conditions with operators, `free-text` off and `hide-operations` on, so its tokens combine with AND like the table's `filters`). Both read and write the enclosing DataTable's structured filters through the context (`filter-apply` on the table with the event first), mapped by `filter-menu-bridge.ts`. `v-model` (`TableAppliedFilter[]`, default `undefined`, emits `update:modelValue`) holds the committed filters: a bound value filters the rows from the first render (client side; under `manualFiltering` it is only reported) and every commit or chip removal is written back. Props `fields?: TableFilterField[]` (default `[]`; the fields to filter on, registered with the table so `FilterMenu.ChipGroup` labels its chips with them) and `title?: string` (default `''`; the menu trigger text, the property filter's accessible name; empty uses each one's catalog). Emits `apply: [event: Event, filters: TableAppliedFilter[]]`. No slots. The applied-filters row of the menu type is `FilterMenu.ChipGroup` with no `fields` in the DataTable `filters` slot; the property type shows its own tokens. Columns are chosen in `CollectionPreferences`, which reads the table's columns from context.
- `table-export-button/table-export-button.vue` — context-aware export control (an `IconButton`, download glyph, its name repeated on a `Tooltip`). Calls the injected `exportCsv(options?)`; the root emits `export` with the resolved rows (a consumer may intercept for server-side export, otherwise the built-in CSV util downloads the visible, ordered columns and filtered rows). Props `filename?: string` (default `''` → `export.csv`), `scope?: 'page' | 'filtered' | 'all'` (default `'filtered'`), `rows?: (scope: 'filtered' | 'all') => object[] | Promise<object[]>` (default `undefined`; the rows the `filtered` and `all` scopes write in place of the rows the table holds, awaited before the `export` event and the download; `useCollection().exportItems` writes every match, not only the page; the `page` scope always writes the rendered page). Slot `trigger` (scope `{ export }`).
- `table-refresh-button/table-refresh-button.vue` — context-aware refresh control (an `IconButton`, refresh glyph). Calls the injected `reload()`; the root emits `refresh`. Binds the `IconButton`'s `loading` to `loading || ` the injected loading flag, so the glyph turns into a `Spinner` and the control can't fire while the table loads. Props `disabled?: boolean` (default `false`) and `loading?: boolean` (default `false`: spins the glyph and blocks a second press while a refresh runs and the current rows stay on screen — the refresh pattern; the table's own `loading` is for a first load with nothing to show). A `Tooltip` repeats its name for pointer users.
- `table-live-button/table-live-button.vue` — context-aware live-tail toggle (a `Button`, outlined, label from the catalog `Live` with a leading dot that turns success-coloured and pulses while live, `motion-reduce:animate-none`). Reads and drives the table's live tail through the injected context; `v-model` (`boolean`, default `false`, emits `update:modelValue`) holds it, and `aria-pressed` mirrors it. Disabled while the table is `loading`. Prop `disabled?: boolean`. The app starts and stops its stream on `update:modelValue`; the table never fetches.
- `table-cell-link/table-cell-link.vue` — cross-resource link preset. Props `label?: string`, `href?: string` (outside the app: an absolute address with a scheme or a leading `//` opens in a new tab with the external mark and a visually hidden `(opens in a new tab)`; a relative address is an in-app link in the same tab, with no mark), `to?: string | Record<string, unknown>` (in-app; the app's registered `RouterLink`, else a plain `href`; never the external mark), `destination?: string` (tooltip `Open <label> in <destination>`), `icon?: string` (default `''`; a glyph class drawn before the name in `var(--text-muted)`, outside the link and `aria-hidden`, naming the provider or the resource type: `az az-github` for a repository, `az az-workloads` for a workload), `copyable?: boolean` (a small copy button right after the label and its `+N` count, never pushed to the far end of a wide cell), `copyValue?: string`, `more?: OverflowCountItem[]`, `noun?: OverflowCountNoun` (default `undefined`; what the `more` values are, the same name as `TableCellTags`). `description?: string` (default `''`; a muted `text-body-xs` second line under the name, outside the link so the link's name stays the label, `__description`: the requester under a ticket subject). `wrapLines?: boolean` (default `false`, the same name as DataTable's; the name wraps onto two lines and breaks a long address where it must, instead of truncating to one, so a list of similar domains or subjects stays tell-apart on a phone; A7-265, A7-056). Clicks stop at the link so a row click does not also fire. No `href`/`to` renders plain truncating text with no mark and no tooltip.
- `table-cell-id/table-cell-id.vue` — identifier preset: the value (`dir="ltr"`, tabular numbers, truncating) and a `CopyButton` pinned to the end edge named `Copy <resource> ID`. Props `value?: string | number`, `resource?: string`.
- `table-cell-status/table-cell-status.vue` — status preset: one `Tag` (`size="medium"`, truncating, the label text `dir="auto"`). Props `label?: string` (empty renders a muted dash), `severity?: TagSeverity` (default `neutral`), `icon?: string`, `loading?: boolean` (default `false`; a `Skeleton` the width of a short tag in place of the tag, with `data-loading` and `aria-busy` on the preset and the visually hidden text `Loading` (`listState.loading`, the key the list states already use) so a screen reader does not meet an empty cell, for a status that is still being fetched while the row itself is on screen: a deploy whose state loads after the list, F12-PV-6). Use it over a bare `Tag` in a cell: it is the shared empty-dash rule. Use `status-indicator` for a live dot plus text, and `severity-tag` for a log severity.
- `table-cell-category/table-cell-category.vue` — category preset: renders `TableCellStatus` with `severity="neutral"` fixed, so it is one neutral `Tag` (`size="medium"`, truncating) or a muted dash, with `data-slot="table-cell-category"` and the testid fallback `table-cell-category` (passed to `TableCellStatus` as its `data-testid`, so a consumer's `data-testid` still wins). Exports `TableCellCategoryProps`. Props `label?: string` (default `''`; the category text, empty renders the dash), `icon?: string` (default `''`; a leading glyph class shared by every value of the column, or one per value from a shared map). No severity prop: a category says which kind, not how it is going, so its colour is a constant (decision F12-NP-1). Its part word `category` is a table domain part (`DOMAIN_PARTS.table` in `packages/ui/scripts/lib/naming-rules.mjs`). Use `TableCellStatus` for a status, and `TableCellTags` for several labels.
- `table-cell-tags/table-cell-tags.vue` — tag list preset: neutral tags, as many as fit the cell (measured with a `ResizeObserver` against a hidden ruler), the rest behind an `OverflowCount`. Props `items?: string[]` (empty renders a muted dash), `icon?: string`, `noun?: OverflowCountNoun` (default `tag` / `tags` from the catalog).
- `table-cell-time/table-cell-time.vue` — last-modified preset: the author's `Avatar` (name on its tooltip; an email reads as a name) and a `<time datetime>` with the relative time (`just now` under 45 s), the absolute time on its tooltip and in visually hidden text. One shared minute clock re-renders every mounted cell; under a `ConfigProvider` with `now` set, every cell reads that reference time instead, so an example, a test or a server render prints the same text wherever and whenever it renders. Props `value?: string | number | Date` (an epoch with 15 digits or more reads as microseconds, like `Timestamp`, with which it shares parsing and relative phrasing; empty or unparseable renders a muted dash), `author?: string`, `avatarSrc?: string`.
- `table-cell-actions/table-cell-actions.vue` — row actions preset: a `DropdownMenu` (`side="bottom"` + `align="end"`) triggered by an outlined ellipsis `IconButton` named `Actions for <name>`. Props `name?: string`, `disabled?: boolean`. Emits `select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]`; `DropdownMenuItemValue` (`string | number`) is re-exported by `./table`. Default slot: `DropdownMenu.Group`s of `DropdownMenu.Item`s.

`./table` also exports `useTableContext` and the `TableContext` type (`CODE_QUALITY.md` § 3.5), so an app can write its own context-aware toolbar part; the composable throws outside a `Table` or `DataTable`. Every part carries `data-slot` with its own name (`table-row`, `table-cell`, `table-export-button`, …) placed before the attribute spread, so a name the app passes wins.

The three toolbar controls `TableExportButton`, `TableRefreshButton` and `TableLiveButton` take `disabled` and `disabledReason` (`CODE_QUALITY.md` § 3.9): with `disabledReason` set on a control its app disabled, it stays focusable (`aria-disabled`) and carries the reason as its `title`, through the `disabledReason` of the `IconButton` or `Button` it renders. A control disabled only by the table loading carries no reason.

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `selected`
- The viewport is always a scroll container (`overflow: auto`): horizontal scroll is automatic when columns overflow; vertical scroll engages only when `maxHeight` constrains the content.
- `data-frozen` on TableHeader (`true`), TableHeadCell / TableCell (`start` | `end`), and TableRow (`true`). A frozen head/body cell renders a CSS-only fade (gradient pseudo-element) just outside its inner edge that dissolves the horizontally scrolling content into the row background (`from-transparent` → `var(--table-row-bg)`, the row-published color, so it matches the row on hover/selected) — `frozen=start` fades on the right, `frozen=end` on the left. The fade tints nothing; it only masks the content sliding under the pinned column.
- Scroll cue: the scroll viewport sits in a `__scroll` frame that sets `data-overflow-start` / `data-overflow-end` from the scroll position (re-measured on scroll and on resize). While content is hidden past an inline edge, an `aria-hidden` gradient as wide as the hidden distance (at most 24 px, none when 4 px or less, so it never sits over text that is otherwise in view) (`__fade-start` / `__fade-end`, `from-transparent` to `var(--bg-surface)`, pointer events off) covers that edge of the viewport, so a phone shows that columns continue; it follows the inline direction under `dir="rtl"`, has no motion, and keeps its gradient under forced colors (fading to `Canvas`). A frozen column on that edge draws its own fade and paints over the cue, which sits below frozen cells and the sticky header (`z-5`).
- `data-state` on TableRow: `selected` | `unselected`; `data-selected` mirrors the `selected` prop; `aria-selected` set when selected.
- `data-type` on TableHeadCell (`default` | `checkbox` | `action` | `slot`) and TableCell (`default` | `checkbox` | `action`).
- `data-align` on head/body cells: `start` | `center` | `end`. A sortable `end` head cell draws its sort button before the label, so the label's end edge lines up with the figures under it (A7-131).
- `data-grow` on head/body cells: `1` | `2` | `3` (flex weight).
- `data-sortable` and `data-sort` (`none` | `ascending` | `descending`) on TableHeadCell; `aria-sort` mirrors `data-sort`.
- `data-sort` (`none` | `ascending` | `descending`) on TableSortButton.
- `data-clickable` on TableCell mirrors the `clickable` prop.
- Density and wrapping: `data-density="compact"` on the root shrinks the body cells (`min-h-9`, `--spacing-2xs` block padding); `data-wrap` lets cell text (and any `.truncate` inside a cell) wrap, except identifiers: `code`, `kbd`, `samp`, `[dir=ltr]` and `text-label-code-*` elements, and any `.truncate` inside them, keep `white-space: nowrap`, so a token such as `p-(--spacing-2xl)` or an ID never splits at a hyphen; they truncate instead. A compact header is `Table.Header density="compact"`.
- Responsive toolbar: the root is the `@container/table`; the toolbar wraps, and below `@md` of the table the `toolbar` slot moves under the title and starts at the start edge. `Table.Toolbar` wraps its controls.
- List states (`CODE_QUALITY.md` § 3.7, decision R1-TABLE-3): while the app sets any of `loading`, `error`, `moreRows`, `loadingMore`, `emptyTitle`, `emptyDescription`, `noMatch` or `filtered`, `Table.Body` renders one more row (`data-slot="table-body-state"`, one cell, sticky to the start edge) in a second `tbody` right after its rows, so the rows' own `tbody` keeps a plain last-child rule that a virtual scroll does not restyle (A7-032) holding the shared `ListState` (`size="medium"`, testid `table-body__state`). It shows the loading row, the failed state with Try again (`retry`), the no-data state (`emptyTitle`, `emptyDescription`) or the no-match state (`noMatch`, when `filtered`) while the body has no rows, and Load more (`load-more`) or the loading-more row after the rows; otherwise the row is `hidden`. The body counts its rendered rows through the shared `countRenderedNodes`, and `ListState` announces each change through the page's one live region. With none of these props set, the body renders no state row, as before. `loading` and `loadingMore` set `aria-busy` on the `table` and the toolbar controls read `loading`.
- Hover-free devices: on a coarse pointer the sort button shows on every sortable column (`pointer-coarse:opacity-100`), so a touch screen has a visible control to tap; tapping it sorts. On a fine pointer it shows on hover, on keyboard focus and on the sorted column.

## Accessibility

- Visible focus: `focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg-canvas)` on the sort button and any interactive cell content.
- Keyboard map: `Tab` focuses the sort button of each sortable column (one tab stop per column, as in the APG sortable table: the header cell itself is not focusable and carries `aria-sort`) and interactive cell content; `Enter`/`Space` on the sort button moves the sort one step (ascending, descending, then unsorted); row click is mouse/touch (no keyboard trap). Body rows are not focusable, so `row-click` is never the only way to open a record: the principal column carries a real link or button (`TableCellLink`, or the `cell-<id>` slot with an anchor, as the Default example does), which keyboard and screen-reader users reach instead (WCAG 2.1.1).
- ARIA and markup (`CODE_QUALITY.md` § 3.10, decision R1-TABLE-1): the parts are native table elements. The grid element inside the scroll viewport (testid `<testid>__table`) is a `table`, not the root: the root also holds the toolbar band, the focusable scroll viewport and the footer, none of which may sit inside a `table`. Every `aria-*` attribute passed to `Table` (`aria-label`, `aria-labelledby`, `aria-describedby`…) is forwarded to that element; every other attribute stays on the root. `table-caption` is a `caption` that names the table, and the `table` also takes `aria-labelledby` to it unless the consumer names it with `aria-label`/`aria-labelledby`. The default slot is the table's content, so it holds `TableCaption`, `TableHeader` and `TableBody` only; anything else goes in `footer` or around the `Table`. `table-header` is a `thead`, `table-body` a `tbody`, `table-row` a `tr`, `table-head-cell` a `th` with `aria-sort` when sortable, `table-cell` a `td`; `table-footer` stays a `div` (it hosts pagination or an action, not rows); selected rows set `aria-selected`. Every part keeps its flex layout (`display: flex` on the native element), so column sizing, sticky header, frozen columns and stacked rows render as before.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including muted header text.
- `motion-reduce:transition-none motion-reduce:transform-none` on animated states.
- Pause, Stop, Hide (WCAG 2.2.2): the `TableLiveButton` dot pulses for as long as the live tail runs. The pulse is an essential status signal (it shows the stream is running, and stops when the stream stops), so it takes `animate-status-pulse` (the catalog's status pulse; `animate-pulse` is the Skeleton loading placeholder's); the user stops it with the same button, and `motion-reduce:animate-none` keeps it still.
- Touch target: the sort button and the row action control are small `IconButton`s (28 px) with a 44 px hit area on a coarse pointer. A `TableCellLink` link keeps its text height; on a coarse pointer a hidden `data-slot="touch-target"` span inside the anchor makes its hit area 44 px tall without moving the text (TT01). A blocked or plain label has no hit area.
- Filter names: `TableFilter` hosts `FilterMenu` (its trigger counts the applied fields in its name) or `PropertyFilter` (a combobox named by `title`); see their specs.

## Right-to-left

- Layout: logical utilities only (`start-` / `end-`, `ps-` / `pe-`, `text-start`); frozen columns pin to the inline start and end edges and the scroll cue sits on the inline edges, so `frozen="end"` pins to the left under `dir="rtl"`.
- Icons: the external mark of `TableCellLink` and the sort glyph do not mirror; a directional glyph passed as `icon` mirrors through the shared directional set, never `rtl:rotate-180`.
- Keyboard: the sort button takes `Enter` / `Space` only; no arrow keys, so nothing changes under `rtl`.
- User data: `TableCellId` wraps the identifier in `dir="ltr"`; `TableCellTags` gives each tag text `dir="auto"`; `TableCellTime` gives its relative time `dir="auto"`; `TableCellStatus` and `TableCellCategory` give the label text `dir="auto"`, since a category such as an environment name is often the app's data.

## Internationalization

| Key                                                                             | English source                                                                                  | Override prop               |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | --------------------------- |
| `listState.loading` / `listState.loadingMore`                                   | `Loading` · `Loading more` (`Loading` is also the hidden text of a loading `TableCellStatus`)   | —                           |
| `listState.errorTitle` / `listState.retry`                                      | `Could not load the list` · `Try again` (the root's `error` message shows under it)             | —                           |
| `listState.emptyTitle` / `listState.noMatch`                                    | `No items` · `No matches`                                                                       | `emptyTitle`, `noMatch`     |
| `listState.loadMore`, `listState.count`                                         | `Load more` · `{count} result` / `{count} results` (spoken)                                     | —                           |
| `tableHeadCell.sortBy`, `tableSortButton.ascending` / `descending` / `unsorted` | `Sort by` · `Sorted ascending` · `Sorted descending` · `Sort column`                            | —                           |
| `tableSearch.placeholder` / `label` / `focusShortcut`                           | `Search` · `Search the table` · `Focus search`                                                  | `placeholder`, `aria-label` |
| `tableExportButton.label`, `tableRefreshButton.label`, `tableLiveButton.label`  | `Export CSV` · `Refresh` · `Live`                                                               | —                           |
| `tableCellLink.open` / `openIn` / `openInNewTab` / `copy`                       | `Open {label}` · `Open {label} in {destination}` · `Open {label} in a new tab` · `Copy {label}` | —                           |
| `tableCellId.copy` / `copyResource`                                             | `Copy ID` · `Copy {resource} ID` (`resource` fills the blank)                                   | —                           |
| `tableCellTags.noun`                                                            | `tag` / `tags` (plural)                                                                         | `noun`                      |
| `tableCellTime.justNow`                                                         | `just now`                                                                                      | —                           |
| `common.newTab`                                                                 | `(opens in a new tab)`, after an external `TableCellLink`                                       | —                           |
| `tableCellActions.label` / `labelFor`                                           | `Row actions` · `Actions for {name}`                                                            | `name`                      |

- The list states of a hand-composed `Table` render through `ListState`, so they read the `listState` keys; the `table.*` keys (`Select all rows`, `No data yet`, `Could not load the data`, …) are read by `DataTable` and listed in [`data-table`](data-table.md).
- The strings come from the locale catalog with the locale of the nearest `ConfigProvider`: `TableCellTime` reads them and its `Intl` formatters through `useLocale`, every other part through `useTranslate`. `TableCellStatus` and `TableCellCategory` render only the label the app passes and have no built-in strings.
- Formatting: `TableCellTime` formats with `Intl.DateTimeFormat` and `Intl.RelativeTimeFormat`; `TableCellTags` counts its `+N` overflow with `Intl.PluralRules` through the catalog plural. No other part formats.

## Responsive

- Container queries: the root is `@container/table`; below `@md` of the table the `toolbar` slot moves under the title.
- Narrow (≤ 640 px or a narrow container): the grid keeps its columns and scrolls sideways inside the viewport, with the scroll cue on the edge that hides columns; the cell presets truncate their label instead of wrapping, unless the root's `wrapLines` (or `TableCellLink`'s own) lets them wrap.
- Touch: the sort button and the row action control are small `IconButton`s (28 px) with a 44 px hit area on a coarse pointer; a `TableCellLink` gets a 44 px tall hit area on a coarse pointer. The sort button shows on every sortable column on a coarse pointer, and on hover, focus and the sorted column on a fine pointer; tapping it sorts (the header cell itself is not a control).
- Reflow: a data table is the WCAG 1.4.10 exception for two-dimensional content: the viewport scrolls horizontally inside the table, never the page.

## Examples

### Default

```vue
<script setup>
  import Table from '@aziontech/ui/table'

  const items = [
    { id: '1001', name: 'Workload Alpha', status: 'Active', editor: 'user1@example.com' },
    { id: '1002', name: 'Workload Bravo', status: 'Inactive', editor: 'user2@example.com' },
    { id: '1003', name: 'Workload Charlie', status: 'Degraded', editor: 'user3@example.com' },
    { id: '1004', name: 'Workload Delta', status: 'Active', editor: 'user4@example.com' },
    { id: '1005', name: 'Workload Echo', status: 'Inactive', editor: 'user5@example.com' }
  ]
</script>

<template>
  <Table bordered>
    <Table.Header>
      <Table.Row>
        <Table.HeadCell principal>Name</Table.HeadCell>
        <Table.HeadCell>Status</Table.HeadCell>
        <Table.HeadCell>Last Editor</Table.HeadCell>
      </Table.Row>
    </Table.Header>
    <Table.Body>
      <Table.Row
        v-for="item in items"
        :key="item.id"
      >
        <Table.Cell principal
          ><span class="min-w-0 flex-1 truncate">{{ item.name }}</span></Table.Cell
        >
        <Table.Cell
          ><span class="min-w-0 flex-1 truncate">{{ item.status }}</span></Table.Cell
        >
        <Table.Cell
          ><span class="min-w-0 flex-1 truncate">{{ item.editor }}</span></Table.Cell
        >
      </Table.Row>
    </Table.Body>
  </Table>
</template>
```

### CellPresets

```vue
<script setup>
  import ConfigProvider from '@aziontech/ui/config-provider'
  import DataTable from '@aziontech/ui/data-table'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import TableCellCategory from '@aziontech/ui/table-cell-category'
  import TableCellId from '@aziontech/ui/table-cell-id'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import TableCellTags from '@aziontech/ui/table-cell-tags'
  import TableCellTime from '@aziontech/ui/table-cell-time'

  const HOUR = 3_600_000
  const NOW = Date.UTC(2026, 10, 10, 12)

  const statusSeverity = (status) =>
    ({ Active: 'success', Failed: 'danger', Pending: 'warning' })[status] ?? 'neutral'

  const rows = [
    {
      id: '1726504',
      name: 'storefront',
      repository: 'example/storefront',
      status: 'Active',
      environment: 'Production',
      domains: ['shop.example.com', 'www.shop.example.com', 'm.shop.example.com'],
      tags: ['production', 'checkout', 'payments', 'europe'],
      updatedAt: new Date(NOW - 2 * HOUR),
      updatedBy: 'jane.doe@example.com'
    },
    {
      id: '1726511',
      name: 'image-optimizer',
      repository: 'example/image-optimizer',
      status: 'Pending',
      environment: 'Staging',
      domains: ['img.example.com'],
      tags: ['media'],
      updatedAt: new Date(NOW - 26 * HOUR),
      updatedBy: 'jonas.weber@example.com'
    },
    {
      id: '1726530',
      name: 'docs-portal',
      repository: '',
      status: 'Failed',
      environment: '',
      domains: ['docs.example.com', 'help.example.com'],
      tags: [],
      updatedAt: new Date(NOW - 9 * 24 * HOUR),
      updatedBy: 'john.smith@example.com'
    },
    {
      id: '1726542',
      name: 'edge-router',
      repository: 'example/edge-router',
      status: '',
      statusLoading: true,
      environment: 'Production',
      domains: ['router.example.com'],
      tags: ['routing'],
      updatedAt: new Date(NOW - 5 * 60 * 1000),
      updatedBy: 'priya.patel@example.com'
    }
  ]

  const columns = [
    { accessorKey: 'name', header: 'Name', principal: true },
    { accessorKey: 'status', header: 'Status', minWidth: 96 },
    { accessorKey: 'environment', header: 'Environment', minWidth: 140 },
    { accessorKey: 'id', header: 'ID', minWidth: 140 },
    { accessorKey: 'repository', header: 'Repository', grow: 2 },
    { accessorKey: 'domains', header: 'Domain', grow: 2 },
    { accessorKey: 'tags', header: 'Tags', grow: 2 },
    { accessorKey: 'updatedAt', header: 'Last modified', minWidth: 160 },
    { id: 'actions', type: 'action', hideable: false }
  ]

  const onAction = (_event, _value, _row) => {}
</script>

<template>
  <ConfigProvider :now="NOW">
    <DataTable
      :data="rows"
      :columns="columns"
      row-key="id"
      aria-label="Workloads"
    >
      <template #cell-name="{ row }">
        <TableCellLink
          :label="row.name"
          :to="`/workloads/${row.id}`"
          destination="Workloads"
        />
      </template>
      <template #cell-environment="{ value }">
        <TableCellCategory
          :label="value"
          icon="az az-layers"
        />
      </template>
      <template #cell-id="{ value }">
        <TableCellId
          :value="value"
          resource="workload"
        />
      </template>
      <template #cell-repository="{ value }">
        <TableCellLink
          v-if="value"
          icon="az az-github"
          :label="value"
          :href="`https://github.com/${value}`"
        />
        <span
          v-else
          class="text-body-sm text-(--text-muted)"
          >—</span
        >
      </template>
      <template #cell-status="{ value, row }">
        <TableCellStatus
          :label="value"
          :severity="statusSeverity(value)"
          :loading="row.statusLoading"
        />
      </template>
      <template #cell-domains="{ row }">
        <TableCellLink
          :label="row.domains[0]"
          :href="`https://${row.domains[0]}`"
          :more="row.domains.slice(1).map((label) => ({ label, href: `https://${label}` }))"
          :noun="{ one: 'domain', other: 'domains' }"
          copyable
        />
      </template>
      <template #cell-tags="{ value }">
        <TableCellTags :items="value" />
      </template>
      <template #cell-updatedAt="{ row }">
        <TableCellTime
          :value="row.updatedAt"
          :author="row.updatedBy"
        />
      </template>
      <template #header-actions>
        <span class="sr-only">Actions</span>
      </template>
      <template #cell-actions="{ row }">
        <TableCellActions
          :name="row.name"
          @select="(event, value) => onAction(event, value, row)"
        >
          <DropdownMenu.Group>
            <DropdownMenu.Item
              value="edit"
              label="Edit"
            />
            <DropdownMenu.Item
              value="clone"
              label="Clone"
            />
          </DropdownMenu.Group>
          <DropdownMenu.Group>
            <DropdownMenu.Item
              value="delete"
              label="Delete"
              severity="danger"
            />
          </DropdownMenu.Group>
        </TableCellActions>
      </template>
    </DataTable>
  </ConfigProvider>
</template>
```

### Empty

```vue
<script setup>
  import Table from '@aziontech/ui/table'
</script>

<template>
  <Table
    bordered
    aria-label="Workloads"
    empty-title="No workloads yet"
    empty-description="Create a workload to serve your first application."
  >
    <Table.Header>
      <Table.Row>
        <Table.HeadCell principal>Name</Table.HeadCell>
        <Table.HeadCell>Status</Table.HeadCell>
        <Table.HeadCell>Last Editor</Table.HeadCell>
      </Table.Row>
    </Table.Header>
    <Table.Body />
  </Table>
</template>
```
