---
name: azion-ui-tables
description: Data tables on @aziontech/ui. Use when you build or review a table, a resource index or any DataTable with cell slots, or when someone asks how to lay out a cell, which toolbar controls to use, why the table overflows the page or why a copy button is misaligned. Covers which table to use, page scroll or internal scroll, the column model and widths, the toolbar, refresh, virtual, stacked and reorderable rows, and one recipe per cell (name, link, domain, ID, status, category, tags, time, actions).
status: active
last_updated: 2026-12-31
scope: general
enforced_by: [azion-ui-prefer-over-custom, azion-ui-component-states, azion-ui-tokens, ui-verify]
---

# Skill: azion-ui-tables

## In short

- Rows that come from data are one `DataTable`: `:data`, `:columns` and `row-key`, with cells through
  `#cell-<key>`. A table that lists a collection binds `tableProps` from `useCollection`.
- Exactly one principal column, first, with the largest share of the width; the actions column comes
  last.
- On a list page the page scrolls and the controls sit above the card; in a full-height workspace or a
  panel the body scrolls inside the table and the toolbar sits in it.
- Every recurring cell has one recipe: `TableCellLink`, `TableCellId`, `TableCellTime`,
  `TableCellStatus`, `ResourceActions`.

## Purpose

A table is where a product shows the most data in the least room, so it is where inconsistency shows
most: one table right-pins its actions and another left-floats them, one domain cell puts a copy button
flush against the text so it lands at a different x on every row. This pattern fixes the **structure** of
a data table and the **cell recipes** it composes, so every table in the app reads the same.

It is the tabular companion to [Forms](../azion-ui-form/SKILL.md) and
[Loading, empty and error states](../azion-ui-states/SKILL.md). [List pages](../azion-ui-lists/SKILL.md)
owns the page around the table.

Find `DataTable`, `Table` and their parts through the `azion-ui` MCP (`suggest_component` /
`get_component`) or `node_modules/@aziontech/ui/catalog.json`: never by reading a component source path.

## How to use

- Apply the structure and the cell recipes to any table you build in this conversation.
- `/azion-ui-tables <file>`: review the file's table against the patterns; per gap report the exact
  line/element (quoted), which pattern it breaks (one sentence), and the concrete fix naming the Azion UI
  component to use.

## When to invoke

- Building or reviewing any list/index page, resource table, or any `DataTable` with cell slots.
- The user asks "the copy button is misaligned", "how do I lay out this cell", "the table overflows the
  page", "which toolbar controls", "how do actions/status/domain cells look".
- After [Loading, empty and error states](../azion-ui-states/SKILL.md) establishes the empty/loading/error
  states, and before `/azion-ui-final-polish`.

## Which table

- **`DataTable` (`@aziontech/ui/data-table`) is the data-driven table.** `:data` and `:columns` render
  the header, rows, selection, paging and states, and carry the table engine. Use it whenever the rows
  come from data.
- **`Table` (`@aziontech/ui/table`) is composed by hand** from its structural parts (`Table.Header`,
  `Table.Row`, `Table.Cell`), the parts `DataTable` renders through. Use it only for a small static
  table, or for cells the column model cannot lay out, with no sort, filter, selection or pages: it has
  no column model, no cell slots and no stacked layout.
- Never build `<tr>` / `<td>` by hand, and never restyle a table's internals: compose inside its slots.
- The toolbar controls (`TableSearch`, `TableExportButton`) and the cell presets (`TableCellStatus`) are
  each their own import (`@aziontech/ui/table-search`, `@aziontech/ui/table-cell-status`), so a screen
  pays only for the ones it renders.

## Two layouts

| | List page | Full-height workspace, pane or drawer |
| --- | --- | --- |
| What scrolls | the page; the table is as tall as its rows | the body inside the table; toolbar and headers stay |
| Height | no `max-height` | `min-h-0 flex-1` parent, `Card h-full`, then `max-height="100%"` and `class="h-full"` |
| Controls | above the card: `CollectionControls` | in the table's `#toolbar` slot |
| Order | PropertyFilter · Refresh · Download CSV · preferences | Filter · Search (`flex-1`) · Refresh · Export · `CollectionPreferences` |
| Data | `v-bind="tableProps"` from `useCollection` | `useCollection`, or `:data` for a short list |
| Block | `view/view-table` | `view/view-events-explorer`, `detail/detail-source` |

## Kinds of column

| Kind | Columns | Sizing |
| --- | --- | --- |
| Principal | the name or version a reader opens | first, no `minWidth`, no `grow` |
| Long text | repository, domain, description, path | no `minWidth`; `grow: 2` only when long and varied |
| Short value | ID, status, environment, tag, date | `minWidth` at the narrowest readable width |
| Number | count, amount, size, percentage, duration | `align: 'end'`, no `grow` |
| Actions | the row menu, last | `{ id: 'actions', type: 'action', hideable: false }` |

## Which cell

| The cell holds | Use |
| --- | --- |
| The row's own name | text that truncates, with its glyph (the principal cell recipe) |
| A name that opens another resource or site | `TableCellLink` with `to` and `destination`, or `href` |
| A domain, or several | `TableCellLink` with `copyable` and `more` |
| A name that opens something on this screen | `TableCellLink` with `clickable` |
| An ID, a token or another copyable value | `TableCellId` |
| A state (Active, Failed, Deploying) | `TableCellStatus`, with `loading` for a state that ends |
| A category (environment, type, tier) | `TableCellCategory` |
| A result word (Allowed, Blocked, Clean) | `Tag` with `size="medium"` |
| A short type code (`A`, `CNAME`) | plain text that truncates |
| Tags | `TableCellTags` |
| When it changed, and who | `TableCellTime`, `author` only without a `Last Editor` column |
| More values of the same kind | `OverflowCount` |
| No value yet, and an action fixes it | `Button variant="link"` that emits an event |
| The actions of the row | `ResourceActions` with `name` and `items` |

## Read next

| You are about to | Read |
| --- | --- |
| Declare columns, fix widths, or let people resize or move columns | [Column model and widths](references/column-model.md) |
| Bind the data, type the slots or page the rows | [Binding a DataTable to data](references/binding-data.md) |
| Build a toolbar inside the table, or refresh live rows | [In-table toolbar and refresh](references/toolbar-and-refresh.md) |
| Fix a height, an empty table or a narrow box; show thousands of rows; reorder rows | [Layout, long lists and row order](references/layout-and-rows.md) |
| Write a cell: name, status, category, boolean, time, tags, ID, actions | [Cell recipes](references/cell-recipes.md) |
| Write a cell or a fact that opens something, a domain or a "+N" | [Links, domains and overflow](references/link-and-domain-cells.md) |

## Hard rules

### Data and columns

- A table that lists records binds `v-bind="tableProps"` from `useCollection`; filters, sort, page and
  selection are not kept in loose refs.
- One `principal: true` column. It is the widest of the row at 1280 px and 1536 px: leave its `grow`
  unset, and give no secondary column an equal or larger one.
- A short value has a `minWidth`; a number is `align: 'end'` and never grows; no fixed pixel `width` on
  every column.
- Columns resize and the widths are saved (`storageKey`, or `@column-resize`); no `resizable: false`
  without a reason. The sum of the `minWidth`s stays under the table's usual width.
- The table owns its sideways scroll: no `overflow-x-auto` wrapper, no `stackable` on a console list.
- More than a few hundred rows on one screen is `virtual` with a `max-height`; otherwise page.
- Density, wrap and stripes come from the saved preferences, never hard-coded per page.
- Order that is data is `reorderable` with `v-model:data`, and that table offers no sort.

### Cells

- The principal column names the **whole** (the unit a reader owns and opens), not an artifact inside it.
- **One** status per row, plus at most one category chip and a `Current` marker. A category never
  branches its colour; colour comes from a `severity`, never a raw colour.
- A boolean is never a column of Yes and No, and a cell never prints an API code.
- A name that leaves the screen is `TableCellLink`: a 12px mark, a tooltip naming the destination, and
  **no mark** without a destination. Never a hand-made copy.
- Copy buttons pin to the cell's end edge, so they line up across the rows.
- A changed-at cell is a relative time, never a raw absolute date.
- Cut-off text shows its full value in the table's own tooltip: no `title` or extra `Tooltip` for it.
- The row menu is named after its row, with destructive options in their own last group.
- A row that is a resource with traffic ends its everyday options with `View logs`, its events of the
  last 15 minutes, and `View metrics` when Real-Time Metrics can filter by it ([navigation levels](../../rules/azion-ui-navigation-levels.md)).
- An interactive control in a non-action cell uses `@click.stop` when the table has `@row-click`.

### Refresh

- A refresh keeps the rows on screen, never moves focus, scroll, page, sort or selection, and a failed
  one keeps the stale rows and says so. Auto-refresh is off by default on a list.

## How to check it works

On every table:

- Every hard rule above holds.
- Dragging a divider to the end of the row at the usual width adds no horizontal scroll and keeps the
  last columns in view.
- Saved widths never cause a scroll: with a wide width saved for a column (or `width` on several), the
  table still fits its box at the usual width; it scrolls only when the floors do not fit.
- The row never ends before the table: narrow every column of a short table one after another and widen
  the window; the columns still reach the table's end edge.
- In a 320 px box the grid scrolls sideways inside the table and the toolbar wraps.
- Measured at a narrow viewport: **zero** cells where `scrollWidth > clientWidth` (catches a link wrapper
  that cannot shrink, which looks fine when wide).
- Copy buttons align across rows, and long text `truncate`s inside `min-w-0`.
- A list whose rows change on their own has `TableRefreshButton :loading` (or the Refresh of
  `CollectionControls`), an `Updated` time beside it, and follows the refresh rules.

On a list page:

- The page scrolls and the table has no `max-height`; the controls row reads PropertyFilter, Refresh,
  Download CSV, preferences.
- An empty or filtered-to-nothing table reaches the bottom of the page with its state centred; the same
  table with rows is as tall as its rows.

In a full-height workspace, a pane or a drawer:

- The body scrolls inside the table and the page does not; the toolbar and the column headers stay.
- The toolbar reads Filter, Search, Refresh, Export, `CollectionPreferences`, and `#filters` holds
  `FilterMenu.ChipGroup` (menu kind).

## Related

- [Showing API data](../azion-ui-api-data/SKILL.md): a cell that holds another resource's ID shows its
  name (`TableCellLink`), and every shape the API sends has one typed formatter.
- [Forms](../azion-ui-form/SKILL.md): form layout and accessibility (the create/edit view a table's "New"
  button opens).
- [Loading, empty and error states](../azion-ui-states/SKILL.md): the loading, empty and error states a
  table must render.
- `/azion-ui-final-polish`: final rhythm/alignment pass over the assembled table.
