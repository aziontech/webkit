# Table API

> The sections of [Table](../table.md) this page holds in full: how it works, props, events and slots, the API of each part.

On this page: [Overview](#overview) · [Props](#props) · [Events](#events) · [Slots](#slots) · [Table.Header](#tableheader) · [Table.Body](#tablebody) · [Table.Footer](#tablefooter) · [Table.Caption](#tablecaption) · [Table.Row](#tablerow) · [Table.HeadCell](#tableheadcell) · [Table.Cell](#tablecell) · [TableCellStatus](#tablecellstatus) · [TableCellCategory](#tablecellcategory) · [TableCellLink](#tablecelllink) · [TableCellId](#tablecellid) · [TableCellTime](#tablecelltime) · [TableCellTags](#tablecelltags) · [TableCellActions](#tablecellactions) · [Table.SortButton](#tablesortbutton) · [Table.Toolbar](#tabletoolbar) · [TableSearch](#tablesearch) · [TableFilter](#tablefilter) · [TableExportButton](#tableexportbutton) · [TableRefreshButton](#tablerefreshbutton) · [TableLiveButton](#tablelivebutton)

## Overview

Compose the anatomy by hand (`Table.Header` / `Table.Body` / `Table.Row` / `Table.HeadCell` / `Table.Cell`): the component owns markup, tokens, accessibility, column sizing (an emphasized principal column), sortable headers, selectable rows and a **freeze system** for sticky columns (an actions column) and a sticky header. The root is light: it frames the scroll viewport, the toolbar band (`title` / `toolbar` slots) and the `footer`, and loads no table engine. For repeated records pass `data` + `columns` to [`data-table`](../data-table.md) instead: DataTable renders through these same parts, and the context-aware toolbar parts (`TableSearch`, `TableFilter`, `TableExportButton`, `TableRefreshButton`, `TableLiveButton`) and the cell presets (`TableCellLink`, `TableCellId`, `TableCellStatus`, `TableCellCategory`, `TableCellTags`, `TableCellTime`, `TableCellActions`) go in its slots. Inside a hand-composed `Table` the toolbar parts have no rows to act on. **What the compound carries.** `@aziontech/ui/table` attaches only the structural parts (`Header`, `Body`, `Footer`, `Caption`, `Row`, `HeadCell`, `Cell`, `SortButton`, `Toolbar`), so a hand-composed table costs what its parts cost. The toolbar controls and the cell presets compose `Tooltip`, `DropdownMenu`, `Popover`, `Input` and `CopyButton`; each is imported from its own entry (`@aziontech/ui/table-search`, `@aziontech/ui/table-cell-status`, …) and is not attached to the compound, so a screen pays only for the ones it renders. **Cell presets.** Seven presets render the cells every list repeats, each inside a cell (or a DataTable `#cell-<id>` slot): `TableCellLink` (a name or a fact value that opens something, in a cell, a `KeyValueList` or a summary card: an address, a route or, with `clickable`, a drawer, an editor or a picker; it reads as default text, never in the link colour; an optional muted leading glyph (`icon`) for the provider or resource type, a 12 px external mark on an address outside the app only (never on an in-app route), a tooltip naming the destination, default text with an underline on hover only (never at rest, in a table or outside one); optional `+N` overflow through `OverflowCount` and a copy button after the name; with `copyable` in a fact (`<dd>`) the name keeps one line and scrolls sideways under a fade when it does not fit; `href` and a string `to` pass the shared `safeHref` check, so an unsafe scheme (`javascript:`, `data:`, any scheme but `http`, `https`, `mailto`, `tel`) or a protocol-relative `//host` renders the label as plain text with no link, tooltip or external mark), `TableCellId` (an identifier with its copy button), `TableCellStatus` (the row's state as one `StatusIndicator`, a dot and a word, a spinner while `loading`), `TableCellCategory` (which kind a row is, an environment, a type or a tier: one neutral `Tag` that takes no severity, so a category never competes with the row's status colour), `TableCellTags` (as many tags as fit, the rest behind `+N`), `TableCellTime` (avatar of the author plus a relative time that updates every minute, or counts from the nearest `ConfigProvider`'s `now`, the absolute time on the tooltip and for screen readers; with no provider `now`, a server render prints the UTC date and the cell switches to the relative time once mounted, so hydration never mismatches) and `TableCellActions` (the row menu named after the row). **Types** (declared in `injection-key.ts`, re-exported by `./table`): the column and slot types DataTable takes (`TableColumn`, `TableCellSlotProps`, `TableHeaderSlotProps`, `TableToolbarSlotProps`, `TableStateSnapshot`, `TableExposed`, `TableAppliedFilter`, `TableFilterField`, `TableDensity`), so a page can type its columns from the compound it already imports. Their shapes are documented in [`data-table`](../data-table.md).

## Props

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

`./table` also exports `useTableContext` and the `TableContext` type, so an app can write its own context-aware toolbar part; the composable throws outside a `Table` or `DataTable`. Every part carries `data-slot` with its own name (`table-row`, `table-cell`, `table-export-button`, …) placed before the attribute spread, so a name the app passes wins.

The three toolbar controls `TableExportButton`, `TableRefreshButton` and `TableLiveButton` take `disabled` and `disabledReason`: with `disabledReason` set on a control its app disabled, it stays focusable (`aria-disabled`) and carries the reason as its `title`, through the `disabledReason` of the `IconButton` or `Button` it renders. A control disabled only by the table loading carries no reason.

## Table.Header

Import: `import TableHeader from '@aziontech/ui/table-header'`

`thead` header band. Props `frozen?: boolean`: sticky top within the scroll container; `density?: 'comfortable' | 'compact'` (default `undefined`) → `compact` shrinks the header cells' height, keeping the body cells' inline padding so a label starts on its column's text (published to the head cells through the row-group context, so the consumer sets it once on the header); DataTable passes its own `density`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `frozen` | `boolean` | `false` | Sticks the header to the top of the scroll container. |
| `density` | `'comfortable' \| 'compact'` | `undefined` | `compact` shrinks the header cells' height and padding for a denser header. |

## Table.Body

Import: `import TableBody from '@aziontech/ui/table-body'`

`tbody` body band. A body that follows another one (a table grouped by area) rules the seam above it with the row divider.

## Table.Footer

Import: `import TableFooter from '@aziontech/ui/table-footer'`

footer band below the viewport, outside the `table` element (hosts the Pagination); muted text.

## Table.Caption

Import: `import TableCaption from '@aziontech/ui/table-caption'`

caption / title line that names the table (`aria-labelledby`); `text-label-sm` muted.

## Table.Row

Import: `import TableRow from '@aziontech/ui/table-row'`

`tr`, flex container.
- Props `selected?: boolean`, `frozen?: boolean`.
- Forwards native listeners (e.g. `@click`) to its root via attribute fallthrough.
- Bottom divider `var(--border-width-default)` / `var(--border-default)`; hover `var(--bg-canvas)`; selected `var(--bg-selected)` with its divider in `var(--border-mark)`, because the dark `--border-default` is the selected fill itself.
- The divider colour is published as `--table-row-divider`, which frozen cells follow.
- The row publishes its resolved background as the `--table-row-bg` custom property so frozen cells (and their edge fade) track the row hover/selected color instead of drifting against it.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `selected` | `boolean` | `false` | Applies the selected row surface and aria-selected. |
| `frozen` | `boolean` | `false` | Sticks the row to the top of the scroll container (pinned row). |

## Table.HeadCell

Import: `import TableHeadCell from '@aziontech/ui/table-head-cell'`

`th`, height 48px, the height of a body row, so the header and the rows read as one grid.
- Props `type?: 'default' | 'checkbox' | 'action' | 'slot'` (`checkbox`/`action` are 40px fixed-width so the header aligns with the body's checkbox/action cells; an `action` header with an empty slot names itself with a visually hidden `tableHeadCell.actions` (`Actions`), so the column header is never empty), `sortable?: boolean`, `sortDirection?: 'none' | 'ascending' | 'descending'`, `align?: 'start' | 'center' | 'end'`, `grow?: 1 | 2 | 3` (flex weight), `principal?: boolean` (defaults the weight to `grow: 2` when `grow` is unset: the principal/emphasized column), `frozen?: 'start' | 'end'`, `movable?: boolean`, `divided?: boolean` (default `false`; draws a `var(--border-default)` line on the header's end edge, never on the last header of the row; `data-divided`).
- Emits `sort: [direction: 'none' | 'ascending' | 'descending']`, the next state of a three-step cycle: unsorted → ascending → descending → unsorted (`none` asks to clear the sort, so a sort is never one-way).
- Renders `table-sort-button` when `sortable`; the header cell itself is not a tab stop (a pointer click anywhere on it still toggles the sort), and the button is named with the column through `aria-labelledby` (`tableHeadCell.sortBy` + the header text: `Sort by Name`), so the direction is read from the header's `aria-sort`.
- The sort glyph of a sortable column is always shown (muted while unsorted), so a column that sorts reads as one before the pointer reaches it, and the whole header takes the hover fill and the default text colour under the pointer.
- When `movable`, a grip button (`az-grip-vertical`, testid `<testid>__grip`, `data-column-grip`) leads the label: it is named `Move <header text>` (`tableHeadCell.move` + the label, through `aria-labelledby`) and described by `tableHeadCell.moveHint`; it emits `move-start: [event: PointerEvent]` on a primary-button press of a mouse or pen and `move-keydown: [event: KeyboardEvent]` on Arrow Left, Arrow Right, Home and End, and a click on it never sorts: it opens the [handle menu](../dropdown-menu.md) (testid `<testid>__move-menu`) with Move left and Move right, which emits `move-step: [event: MouseEvent | KeyboardEvent, direction: 'start' | 'end']`, the inline side, so Move left is `end` under `rtl`. `moveDirections?: ('start' | 'end')[]` (default both) says which steps are enabled.
- The head cell only draws the grip and reports the gesture: DataTable moves the column (`TableColumn.movable`, see [`data-table`](../data-table.md)), and a composed table that sets `movable` answers the three events itself.
- `checkbox` and `action` head cells never draw a grip.
- On a coarse pointer the grip is hidden (the drag is a mouse gesture; a touch screen reorders through the app's column controls).
- When `resizable`, renders a drag-to-resize handle on the right edge, its divider line running the full height of the cell, top to bottom (`resizing` reflects the active drag; `resizeHandler` is the handler DataTable supplies). With a `resizeHandler`, a click on the divider opens the [handle menu](../dropdown-menu.md) (testid `<testid>__resize-menu`) with Wider and Narrower, 48 px a click. The same menu has a button of its own, named `Column width` plus the header text (testid `<testid>__resize`): on a fine pointer it is the divider itself, 24 px wide across the edge, and it shows the focus ring; on a coarse pointer it is a visible ellipsis button at the end of the header, with a 44 px hit area. `resizeStop` (default `true`) puts that button in the Tab order; `Arrow Left` / `Arrow Right` (they swap under `rtl`), `Home` and `End` on it move focus to the width button of the next shown column, as its `tableHeadCell.resizeHint` description says.
- A header is named by its label alone (`aria-labelledby`), never by the grip, sort or width buttons inside it; an `aria-label` or `aria-labelledby` of the consumer wins.
- `resizing`, `resizeHandler` and `resizeStop` are internal plumbing DataTable passes to its own head cells; they are not part of the composition API (a composed table resizes nothing).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `type` | `'default' \| 'checkbox' \| 'action' \| 'slot'` | `'default'` | checkbox = select-all column; action = 40px header matching an action body cell; slot = free-form. |
| `sortable` | `boolean` | `false` | Renders the sort button and the sort affordance. |
| `sortDirection` | `'none' \| 'ascending' \| 'descending'` | `'none'` | Current sort direction; controlled. |
| `align` | `'start' \| 'center' \| 'end'` | `'start'` | Text alignment. |
| `grow` | `1 \| 2 \| 3` | `undefined` | Flex weight; the principal column uses 2. |
| `principal` | `boolean` | `false` | Marks the principal column — defaults its weight to `grow: 2` when `grow` is not set. |
| `frozen` | `'start' \| 'end'` | `undefined` | Pins the column to the start or end edge of the scroll container. |
| `movable` | `boolean` | `false` | Renders the grip that asks to move this column; the grip reports the gesture and the table moves the column. |
| `moveDirections` | `TableHeadCellMoveDirection[]` | `['start', 'end']` | Sides the column can still move to; the grip's menu shows the other side disabled. |
| `divided` | `boolean` | `false` | Draws a line on the header's end edge, for a table that rules its columns; the last header of the row never draws one. |
| `resizable` | `boolean` | `false` | Renders a handle on the end edge: a drag sets the width, a click opens a menu that steps it. |
| `resizing` | `boolean` | `false` | Whether this column is currently being resized (drag active). |
| `resizeHandler` | `( event: MouseEvent \| globalThis.TouchEvent \| KeyboardEvent, step?: number ) => void` | `undefined` | Starts the resize drag on mousedown or touchstart; called with a `step` in pixels when the width menu asks for a wider (positive) or narrower (negative) column. |
| `resizeStop` | `boolean` | `true` | Puts the width button in the Tab order; DataTable gives it to one column, and the arrow keys reach the others. |

## Table.Cell

Import: `import TableCell from '@aziontech/ui/table-cell'`

`td`, min height 48px.
- Props `type?: 'default' | 'checkbox' | 'action'`, `align?: 'start' | 'center' | 'end'`, `grow?: 1 | 2 | 3`, `principal?: boolean` (defaults the weight to `grow: 2` when `grow` is unset: the principal/emphasized column), `frozen?: 'start' | 'end'`, `clickable?: boolean` (underlines the cell text), `divided?: boolean` (default `false`; draws a `var(--border-default)` line on the cell's end edge, never on the last cell of the row; `data-divided`; set it on every cell of a column and on its head cell to rule the column).
- Cell text stays on one line and truncates, unless the root sets `wrapLines`.
- A cell is never wider than the table itself (`max-w-[100cqi]` against the `@container/table` root), so one value longer than the visible table ends in an ellipsis inside the frame instead of widening the table past it; the cap never binds while the value fits, so other columns keep their widths.
- A principal cell (and its header cell, which carry `data-principal`) is capped tighter, at `max(var(--size-48), 50cqi)`: a long name, event or host truncates there instead of widening every row, so the columns after it stay in view when they would otherwise fit; a short principal value keeps its own width.
- The consumer keeps the full value available on the truncated element (a `title`, as the version-detail tables do).
- A `grow` column carries a fixed, content-independent flex basis (`flex: <grow> 0 5rem`) identical to its header cell, so the column resolves to the same width in the header and in every body row; when the table overflows it shrinks to that minimum and the viewport scrolls horizontally, instead of each row sizing the column to its own content, which misaligned the header from the body.
- A `width` column overrides the basis with a fixed pixel width; a `minWidth` column is measured and pinned to one resolved width (the larger of that floor and the widest of its header and rendered cells), so it reserves nothing it is not using and never truncates the chip inside it.
- Content (avatar, tag, icon, description, copy, "+99") is composed by the consumer via the default slot using existing primitives.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `type` | `'default' \| 'checkbox' \| 'action'` | `'default'` | checkbox holds the row checkbox; action holds the row menu trigger. |
| `align` | `'start' \| 'center' \| 'end'` | `'start'` | Text alignment. |
| `grow` | `1 \| 2 \| 3` | `undefined` | Flex weight; the principal column uses 2. |
| `principal` | `boolean` | `false` | Marks the principal column — defaults its weight to `grow: 2` when `grow` is not set. |
| `frozen` | `'start' \| 'end'` | `undefined` | Pins the column to the start or end edge of the scroll container. |
| `clickable` | `boolean` | `false` | Underlines the cell text to signal it links somewhere. |
| `divided` | `boolean` | `false` | Draws a line on the cell's end edge, for a table that rules its columns; the last cell of a row never draws one. |

## TableCellStatus

Import: `import TableCellStatus from '@aziontech/ui/table-cell-status'` (companion part: import it on its own, it is not attached to the compound)

status preset: the state of the row's resource (Active, Failed, Deploying, Paid) as one `StatusIndicator`, a dot in the severity colour beside the word, truncating.
- Props `label?: string` (empty renders a muted dash), `severity?: StatusIndicatorSeverity` (default `neutral`), `loading?: boolean` (default `false`; a spinner replaces the dot and the label gains an ellipsis, for a state that ends on its own such as Deploying or Building; a list never pulses).
- Use it over a bare `StatusIndicator` in a cell: it is the shared empty-dash rule.
- A result or a category (Allowed, Blocked, Clean, Production, Owner, an account type) is a `Tag` (or `TableCellCategory`), never this preset, and a log severity is a `severity-tag`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | The state text. Empty renders a muted dash. |
| `severity` | `'neutral' \| 'info' \| 'success' \| 'warning' \| 'danger'` | `'neutral'` | Semantic colour of the status dot; keep it from one shared helper per status set. |
| `loading` | `boolean` | `false` | Transitional status (Deploying): a spinner replaces the dot and the label gains an ellipsis. |

## TableCellCategory

Import: `import TableCellCategory from '@aziontech/ui/table-cell-category'` (companion part: import it on its own, it is not attached to the compound)

category preset: one neutral `Tag` (`size="medium"`, truncating, the label text `dir="auto"`) or a muted dash, with `data-slot="table-cell-category"` and the testid fallback `table-cell-category` (a consumer's `data-testid` wins).
- Exports `TableCellCategoryProps`.
- Props `label?: string` (default `''`; the category text, empty renders the dash), `icon?: string` (default `''`; a leading glyph class shared by every value of the column, or one per value from a shared map).
- No severity prop: a category says which kind, not how it is going, so its colour is a constant. Its part word `category` is a table domain part (`DOMAIN_PARTS.table` in `packages/ui/scripts/lib/naming-rules.mjs`).
- Use `TableCellStatus` for a status, and `TableCellTags` for several labels.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Which kind the row is: an environment, a type or a tier. Empty renders a muted dash. |
| `icon` | `string` | `''` | Azion icon class for a leading glyph, shared by the column or picked from one shared map. |

## TableCellLink

Import: `import TableCellLink from '@aziontech/ui/table-cell-link'` (companion part: import it on its own, it is not attached to the compound)

cross-resource link preset.
- Props `label?: string`, `href?: string` (outside the app: an absolute address with a scheme or a leading `//` opens in a new tab with the external mark and a visually hidden `(opens in a new tab)`; a relative address is an in-app link in the same tab, with no mark), `to?: string | Record<string, unknown>` (in-app; the app's registered `RouterLink`, else a plain `href`; never the external mark), `destination?: string` (tooltip `Open <label> in <destination>`), `icon?: string` (default `''`; a glyph class drawn before the name in `var(--text-muted)`, outside the link and `aria-hidden`, naming the provider or the resource type: `az az-github` for a repository, `az az-workloads` for a workload), `copyable?: boolean` (a small copy button right after the label and its `+N` count, never pushed to the far end of a wide cell), `copyValue?: string`, `more?: OverflowCountItem[]`, `noun?: OverflowCountNoun` (default `undefined`; what the `more` values are, the same name as `TableCellTags`).
- `description?: string` (default `''`; a muted `text-body-xs` second line under the name, outside the link so the link's name stays the label, `__description`: the requester under a ticket subject).
- `wrapLines?: boolean` (default `false`, the same name as DataTable's; the name wraps onto two lines and breaks a long address where it must, instead of truncating to one, so a list of similar domains or subjects stays tell-apart on a phone).
- `clickable?: boolean` (default `false`; with no `href` or `to`, the name renders as a `<button type="button">` with the same look, underline on hover and tooltip `Open <label>`, for a name that opens a drawer, an editor or a picker instead of an address: a setting, a rule, an account, a folder).
- `active?: boolean` (default `false`; the name is the item you are on, the current account or the open folder, and carries `aria-current="true"`).
- The name is `var(--text-default)` with no underline at rest and underlines on hover only, in a table cell, a `KeyValueList.Item` and a summary card fact alike; there is no prop for an underline at rest.
- Event `click` `(event: MouseEvent)`: fires when the name is activated, as a link or as a button; the click stops at the name so a row click does not also fire.
- No `href`, `to` or `clickable` renders plain truncating text with no mark and no tooltip.
- A name in a table or a list never takes `Button variant="link"`: the link colour is for a link inside running text.
- As a fact (inside any `<dd>`: a `KeyValueList.Item`, a summary card fact) the name is never cut: it wraps in full, the glyph stays on its first line and the external mark follows its last letter.
- The preset sizes to its content and never grows past its container, so it sits beside a `Tag`, a Latest label or a copy button with no wrapper. It is also the value that opens something outside a table, in a `KeyValueList.Item` or a summary card fact: an ID, an organization, a domain, a website, never a blue `Link`.
- An empty value whose fix is an action (`Connect Git repository` under Source, in a cell or a fact) is not this preset: it is a `Button variant="link"` that emits an event the app routes, never a `Link` with a placeholder `href` such as `#connect-repository`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | The resource name shown in the cell. |
| `href` | `string` | `''` | An absolute address outside the app (`https:`, `http:`, `mailto:`, `tel:`); opens in a new tab with the external mark. A relative address is treated as an in-app link. Any other scheme (`javascript:`, `data:`) or a protocol-relative `//host` renders the label as plain text. |
| `to` | `string \| Record<string, unknown>` | `undefined` | An in-app route; rendered with the app's `RouterLink` when one is registered, otherwise as a plain link. A string route with an unsafe scheme renders the label as plain text. |
| `destination` | `string` | `''` | Where an in-app link leads (`Workloads`), for the tooltip `Open <label> in <destination>`. |
| `icon` | `string` | `''` | Glyph class drawn before the name, muted (the provider or resource type: `az az-git-branch`, `az az-workloads`). |
| `copyable` | `boolean` | `false` | Adds a copy button right after the name and its count. In a fact (`<dd>`) the name then keeps one line and scrolls sideways when it does not fit. |
| `copyValue` | `string` | `''` | Text the copy button copies; defaults to `label`. |
| `more` | `OverflowCountItem[]` | `[]` | More values of the same type, shown as a `+N` chip after the name. |
| `noun` | `OverflowCountNoun` | `undefined` | What the `more` values are (`{ one: 'domain', other: 'domains' }`), the same name as CellTags. |
| `description` | `string` | `''` | Muted second line under the name (the requester, the region), outside the link. |
| `wrapLines` | `boolean` | `false` | Lets the name wrap onto two lines, breaking a long address anywhere, instead of truncating to one. |
| `clickable` | `boolean` | `false` | With no `href` or `to`, renders the name as a button that emits `click`, for a name that opens a drawer, an editor or a picker instead of an address; it reads the same as a link. |
| `active` | `boolean` | `false` | The name is the item you are on (the current account, the open folder): sets `aria-current` on it. |

## TableCellId

Import: `import TableCellId from '@aziontech/ui/table-cell-id'` (companion part: import it on its own, it is not attached to the compound)

identifier preset: the value (`dir="ltr"`, tabular numbers, truncating) and a `CopyButton` pinned to the end edge named `Copy <resource> ID`. Props `value?: string | number`, `resource?: string`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string \| number` | `''` | The identifier shown and copied. |
| `resource` | `string` | `''` | What the identifier belongs to, for the copy button's name (`Copy workload ID`). |

## TableCellTime

Import: `import TableCellTime from '@aziontech/ui/table-cell-time'` (companion part: import it on its own, it is not attached to the compound)

last-modified preset: the author's `Avatar` (name on its tooltip; an email reads as a name) and a `<time datetime>` with the relative time (`just now` under 45 s), the absolute time on its tooltip and in visually hidden text.
- One shared minute clock re-renders every mounted cell; under a `ConfigProvider` with `now` set, every cell reads that reference time instead, so an example, a test or a server render prints the same text wherever and whenever it renders.
- Props `value?: string | number | Date` (an epoch with 15 digits or more reads as microseconds, like `Timestamp`, with which it shares parsing and relative phrasing; empty or unparseable renders a muted dash), `author?: string`, `avatarSrc?: string`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string \| number \| Date` | `undefined` | The moment: a `Date`, an epoch in milliseconds or an ISO string. Empty or unparseable renders a muted dash. |
| `author` | `string` | `''` | Who made the change: a name or an email (`jane.doe@example.com` reads `Jane Doe`). Shows an avatar with the name on its tooltip. |
| `avatarSrc` | `string` | `''` | Avatar image for `author`. |

## TableCellTags

Import: `import TableCellTags from '@aziontech/ui/table-cell-tags'` (companion part: import it on its own, it is not attached to the compound)

tag list preset: neutral tags, as many as fit the cell (measured with a `ResizeObserver` against a hidden ruler), the rest behind an `OverflowCount`. Props `items?: string[]` (empty renders a muted dash), `icon?: string`, `noun?: OverflowCountNoun` (default `tag` / `tags` from the catalog).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `string[]` | `[]` | The tags. As many as fit show; the rest hide behind a `+N` chip. Empty renders a muted dash. |
| `icon` | `string` | `''` | Azion icon class for a leading glyph that names the column. |
| `noun` | `OverflowCountNoun` | `undefined` | What the tags are, for the `+N` popover. Empty uses the catalog (`tag` / `tags`). |

## TableCellActions

Import: `import TableCellActions from '@aziontech/ui/table-cell-actions'` (companion part: import it on its own, it is not attached to the compound)

row actions preset: a `DropdownMenu` (`side="bottom"` + `align="end"`) triggered by an outlined ellipsis `IconButton` named `Actions for <name>`. Props `name?: string`, `disabled?: boolean`. Emits `select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]`; `DropdownMenuItemValue` (`string | number`) is re-exported by `./table`. Default slot: `DropdownMenu.Group`s of `DropdownMenu.Item`s.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `name` | `string` | `''` | The row's name, for the trigger's accessible name (`Actions for edge-app`). Empty uses `Row actions`. |
| `disabled` | `boolean` | `false` | Disables the trigger. |

## Table.SortButton

Import: `import TableSortButton from '@aziontech/ui/table-sort-button'`

sort control used inside `table-head-cell`, rendered as the Azion UI `IconButton` (`variant="ghost"`, `size="small"` → 28×28) so size, padding, and alignment match the design system.
- Prop `sortDirection?: 'none' | 'ascending' | 'descending'` (the same name as `table-head-cell`).
- Emits `sort: [direction: 'none' | 'ascending' | 'descending']` (the same event and the same three-step cycle as `table-head-cell`).
- To hide it while keeping its space, pass `class="invisible"`.
- Glyphs via `az az-chevrons-up-down` (none) / `az az-arrow-up-narrow-wide` (ascending) / `az az-arrow-down-wide-narrow` (descending).
- Attributes (`aria-labelledby`, `class`) are forwarded to the `IconButton`; its own label (`Sort column`, `Sorted ascending`, `Sorted descending`) applies only when nothing names it.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `sortDirection` | `'none' \| 'ascending' \| 'descending'` | `'none'` | Current sort direction shown by the glyph. |

## Table.Toolbar

Import: `import TableToolbar from '@aziontech/ui/table-toolbar'`

flex container (end-aligned) for toolbar actions placed in the `toolbar` slot; injects the table context for its testId.

## TableSearch

Import: `import TableSearch from '@aziontech/ui/table-search'` (companion part: import it on its own, it is not attached to the compound)

Use TableSearch for one free-text search over the table's rows.
- A context-aware search input.
- Reads and drives the TanStack `globalFilter` of the enclosing DataTable through the injected context, so it needs no wiring.
- `v-model` (`string`, default `undefined`, emits `update:modelValue`) holds the search text: a bound value filters the rows from the first render and every change the field or `clearFilters()` makes is written back.
- Renders at the medium height (32px), the height of the other toolbar controls.
- Props `placeholder?: string` (default `''`; empty uses the locale catalog, `Search` in English) and `ariaLabel?: string` (default `''`; empty uses `tableSearch.label`, `Search the table`), so the field is never named only by its placeholder.
- While mounted it registers `/` with `useShortcuts` (listed as `tableSearch.focusShortcut`, Focus search): the key focuses the field from anywhere on the page except while typing in another field, with a modifier held, or from inside a modal layer that does not hold the search (the console keyboard standard).
- Rendered outside a DataTable it has no rows to search and warns once in the console.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `placeholder` | `string` | `''` | Placeholder text for the search input. Empty uses the locale catalog (`Search`). |
| `ariaLabel` | `string` | `''` | Accessible name of the search field. Empty uses the locale catalog (`Search the table`). |
| `modelValue` | `string` | `undefined` | Two-way value (`v-model`). |

## TableFilter

Import: `import TableFilter from '@aziontech/ui/table-filter'` (companion part: import it on its own, it is not attached to the compound)

Use TableFilter only as the toolbar slot that hosts FilterMenu (`type="menu"`) or PropertyFilter (`type="property"`) wired to the table; it is not a third filter.
- `type?: 'menu' | 'property'` (default `'menu'`) picks the host by data shape: `menu` renders [`FilterMenu`](../filter-menu.md) (facets picked from known values; `select`, `multi-select` and `date` fields) and `property` renders [`PropertyFilter`](../property-filter.md) (typed conditions with operators, `free-text` off and `show-operations` off, so its tokens combine with AND like the table's `filters`).
- Both read and write the enclosing DataTable's structured filters through the context (`filter-apply` on the table with the event first), mapped by `filter-menu-bridge.ts`.
- `v-model` (`TableAppliedFilter[]`, default `undefined`, emits `update:modelValue`) holds the committed filters: a bound value filters the rows from the first render (client side; under `manualFiltering` it is only reported) and every commit or chip removal is written back.
- Props `fields?: TableFilterField[]` (default `[]`; the fields to filter on, registered with the table so `FilterMenu.ChipGroup` labels its chips with them) and `title?: string` (default `''`; the menu trigger text, the property filter's accessible name; empty uses each one's catalog).
- Emits `apply: [event: Event, filters: TableAppliedFilter[]]`.
- No slots.
- The applied-filters row of the menu type is `FilterMenu.ChipGroup` with no `fields` in the DataTable `filters` slot; the property type shows its own tokens.
- Columns are chosen in `CollectionPreferences`, which reads the table's columns from context.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `fields` | `TableFilterField[]` | `[]` | Fields to filter on (id, label, value type, allowed operators, select options); `FilterMenu.ChipGroup` labels its chips with them. |
| `title` | `string` | `''` | Trigger text of the menu, accessible name of the property filter. Empty uses the locale catalog. |
| `type` | `'menu' \| 'property'` | `'menu'` | `menu` hosts FilterMenu (facets picked from known values); `property` hosts PropertyFilter (typed conditions with operators). |
| `modelValue` | `TableAppliedFilter[]` | `undefined` | Two-way value (`v-model`). |

## TableExportButton

Import: `import TableExportButton from '@aziontech/ui/table-export-button'` (companion part: import it on its own, it is not attached to the compound)

context-aware export control (an `IconButton`, download glyph, its name repeated on a `Tooltip`).
- Calls the injected `exportCsv(options?)`; the root emits `export` with the resolved rows (a consumer may intercept for server-side export, otherwise the built-in CSV util downloads the visible, ordered columns and filtered rows).
- Props `filename?: string` (default `''` → `export.csv`), `scope?: 'page' | 'filtered' | 'all'` (default `'filtered'`), `rows?: (scope: 'filtered' | 'all') => object[] | Promise<object[]>` (default `undefined`; the rows the `filtered` and `all` scopes write in place of the rows the table holds, awaited before the `export` event and the download; `useCollection().exportItems` writes every match, not only the page; the `page` scope always writes the rendered page).
- Slot `trigger` (scope `{ export }`).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `filename` | `string` | `''` | Download filename; empty writes `export.csv`. |
| `scope` | `'page' \| 'filtered' \| 'all'` | `'filtered'` | Which rows to export. |
| `rows` | `(scope: 'filtered' \| 'all') => object[] \| Promise<object[]>` | `undefined` | Rows the `filtered` and `all` scopes write in place of the rows the table holds: `useCollection().exportItems` writes every match, not only the page. A promise is awaited before the `export` event and the download. |
| `disabled` | `boolean` | `false` | Disables the control. |
| `disabledReason` | `string` | `''` | Why the action is unavailable. While `disabled`, the control stays focusable and carries this text as its description, shown by the browser on hover. |

## TableRefreshButton

Import: `import TableRefreshButton from '@aziontech/ui/table-refresh-button'` (companion part: import it on its own, it is not attached to the compound)

context-aware refresh control (an `IconButton`, refresh glyph).
- Calls the injected `reload()`; the root emits `refresh`.
- Binds the `IconButton`'s `loading` to `loading || ` the injected loading flag, so the glyph turns into a `Spinner` and the control can't fire while the table loads.
- Props `disabled?: boolean` (default `false`) and `loading?: boolean` (default `false`: spins the glyph and blocks a second press while a refresh runs and the current rows stay on screen: the refresh pattern; the table's own `loading` is for a first load with nothing to show).
- A `Tooltip` repeats its name for pointer users.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `disabled` | `boolean` | `false` | Disables the control. |
| `loading` | `boolean` | `false` | Spins the glyph while a refresh runs and the current rows stay on screen; the control cannot fire again meanwhile. |
| `disabledReason` | `string` | `''` | Why the action is unavailable. While `disabled`, the control stays focusable and carries this text as its description, shown by the browser on hover. |

## TableLiveButton

Import: `import TableLiveButton from '@aziontech/ui/table-live-button'` (companion part: import it on its own, it is not attached to the compound)

context-aware live-tail toggle (a `Button`, outlined, label from the catalog `Live` with a leading dot that turns success-coloured and pulses while live, `motion-reduce:animate-none`). Reads and drives the table's live tail through the injected context; `v-model` (`boolean`, default `false`, emits `update:modelValue`) holds it, and `aria-pressed` mirrors it. Disabled while the table is `loading`. Prop `disabled?: boolean`. The app starts and stops its stream on `update:modelValue`; the table never fetches.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `disabled` | `boolean` | `false` | Disables the control (in addition to the injected loading state). |
| `disabledReason` | `string` | `''` | Why the action is unavailable. While `disabled`, the control stays focusable and carries this text as its description, shown by the browser on hover. |
| `modelValue` | `boolean` | `false` | Two-way value (`v-model`). |
