---
name: azion-ui-tables
description: Data tables on @aziontech/ui — one data-driven <DataTable> bound to `useCollection` (`v-bind="tableProps"`, client or server mode) or given :data :columns row-key directly, with virtual rows for thousands of records, reorderable rows (drag or keyboard, `v-model:data`) when the order is the data, and the density / wrap / stripe preferences, with a column model (principal, grow, sortable, type:'action', hideable), a fixed toolbar (Filter · Search · RefreshButton · Export · CollectionPreferences) + FilterMenu.ChipGroup and the refresh pattern (keep rows while refreshing, an Updated time, auto-refresh rules), scrolling its body internally via the h-full/min-h-0 chain. Ships the cell presets every table shares — TableCellLink (cross-resource link with its destination tooltip; the domain cell with `+N` OverflowCount and an end-pinned copy button), TableCellId, TableCellStatus (the state as a StatusIndicator dot and word; a result or a category is a Tag), TableCellTags, TableCellTime (avatar + relative time) and TableCellActions (row menu named after the row). The tabular companion to /azion-ui-form and /azion-ui-states.
status: active
last_updated: 2026-12-19
scope: general
enforced_by: [azion-ui-prefer-over-custom, azion-ui-component-states, azion-ui-tokens, ui-verify]
---

# Skill: azion-ui-tables

## In short

- One data-driven `Table`: `:data`, `:columns` and `row-key`, with cells through `#cell-<key>`.
- A table that lists a collection binds `tableProps` from `useCollection`.
- Exactly one principal column, first, with the largest share of the width; the actions column
  comes last; the toolbar reads Filter, Search, Refresh, Export, then the preferences.
- The body scrolls inside the table, never the page.
- Every recurring cell has one recipe: `TableCellLink`, `TableCellId`, `TableCellTime`,
  `TableCellStatus`, `TableCellActions`.

## Purpose

A table is where a product shows the most data in the least room, so it is where inconsistency shows
most: one table right-pins its actions and another left-floats them, one domain cell puts a copy button
flush against the text so it lands at a different x on every row, one table overflows the page instead of
scrolling its own body. This pattern fixes the **structure** of a data table built on the Azion UI `Table`
(`@aziontech/ui/table`) and the **cell recipes** it composes, so every table in the app reads the
same and every recurring cell type (name, status, domain, actions, copy) looks identical across screens.

It is the tabular companion to [Forms](../azion-ui-form/SKILL.md) (form layout) and [Loading, empty and error states](../azion-ui-states/SKILL.md) (the loading / empty /
error states a table must render). This pattern owns **the Table setup, the column model, the toolbar,
internal scroll, and the cell recipes**: including the aligned domain cell.

Find the `Table` and its sub-components through the `azion-ui` MCP (`suggest_component` / `get_component`)
or `node_modules/@aziontech/ui/catalog.json`: never by reading a component source path.

## How to use

- [Tables](../azion-ui-tables/SKILL.md): apply the structure + cell recipes below to any table you build in this conversation.
- `/azion-ui-tables <file>`: review the file's table against the patterns; per gap report the exact
  line/element (quoted), which pattern it breaks (one sentence), and the concrete fix naming the Azion UI
  component to use.

## When to invoke

- Building or reviewing any list/index page, resource table, or any `<Table>` with cell slots.
- The user asks "the copy button is misaligned", "how do I lay out this cell", "the table overflows the
  page", "which toolbar controls", "how do actions/status/domain cells look".
- After [Loading, empty and error states](../azion-ui-states/SKILL.md) establishes the empty/loading/error states, and before `/azion-ui-final-polish`.

## The Table — data-driven, one shape

Tables are **data-driven**, not hand-authored rows: pass `:data` + `:columns` and render each column
through a `#cell-<accessorKey>` slot. Never build `<tr>`/`<td>` by hand, and never restyle the Table's
internals: compose inside its slots.

`DataTable` (`@aziontech/ui/data-table`) is the data-driven table: `DataTable :data :columns`
renders the header, rows, selection, paging and states, and carries the `@tanstack/vue-table` engine.
The toolbar controls (`TableSearch`, `TableExportButton`) and the cell presets (`TableCellStatus`) you
put in DataTable's slots are each their own import (`@aziontech/ui/table-search`,
`@aziontech/ui/table-cell-status`), so a screen pays only for the ones it renders. `Table`
(`@aziontech/ui/table`) is the compound of structural parts DataTable renders through; composing rows by hand from the parts
(`Table.Header`, `Table.Row`, `Table.Cell`) is for a component author building a new table primitive.
A screen or block never composes rows from them, even a short static list: a hand-composed table loses
the column model, the cell slots and the opt-in stacked layout.

### Bind it to `useCollection` — the default for any list

A table that lists records is a collection: bind it to `useCollection`
(`@aziontech/ui/use-collection`, see [List pages](../azion-ui-lists/SKILL.md)) and let the composable own the filter, the
sort, the page, the selection and the saved preferences. One `v-bind` carries all of it:

```vue list-page.vue
<script setup>
  import PropertyFilter from '@aziontech/ui/property-filter'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import DataTable from '@aziontech/ui/data-table'
  import { useCollection } from '@aziontech/ui/use-collection'

  const { tableProps, propertyFilterProps } = useCollection({
    items: applications, // or fetch: ({ filter, sort, page, pageSize, signal }) => api(…)
    columns,
    propertyFiltering: { properties },
    pagination: { pageSize: 10 },
    selection: {},
    preferences: { storageKey: 'applications-table' },
    url: true
  })
</script>

<template>
  <PropertyFilter v-bind="propertyFilterProps" />
  <DataTable
    v-bind="tableProps"
    :bordered="false"
  >
    <template #cell-status="{ value }">
      <TableCellStatus
        :label="value"
        :severity="statusSeverity(value)"
      />
    </template>
  </DataTable>
</template>
```

`tableProps` sets `manualSorting` / `manualFiltering` and `<DataTablePagination v-bind="paginationProps" manual />`
in the `pagination` slot pages it, so the table renders the one page it is given; the header checkbox selects that page and the selection survives paging. The columns
arrive ordered and hidden per the saved preferences, with `density`, `wrapLines` and `striped`.
Three more preferences are column settings `tableProps` applies to every column but the actions:
`resizableColumns` (default `true`; `false` sets `resizable: false`), `movableColumns` (default
`false`; `true` sets `movable: true` unless the column says `movable: false`) and `columnLines`
(default `false`; `true` sets `divided: true`, a line between the columns). A list page offers them
in its View settings, they are saved with the others, and `preferences: { defaults }` sets where a
list starts. `setPreferences({ columns: undefined, columnWidths: undefined })` puts the order, the
visibility and the widths back to the list's defaults.

Every column resizes: its header has a drag handle, on by default. Leave it on; set `resizable: false`
only on a column whose width must not change (frozen and action columns never resize). When a drag
ends the table emits `column-resize` with the column id and its new width; `tableProps` listens, keeps
the width in the saved preferences and passes it back as the column's `width`, so with
`preferences: { storageKey }` a resized column keeps its width after a reload. A table without
`useCollection` does the same itself: save the width from `@column-resize` in `localStorage` under a
key unique to that table and merge it into the column's `width`.

A drag never pushes a column out of the table (TBL-RS-2). The dragged column takes its room from the
columns after it: they narrow down to their floors (the larger of `minWidth` and the header label),
and then the divider stops. A table that fits its box never starts to scroll sideways because of a
drag, so the columns at the end of the row (the action column, the last values) stay in view. The
room a drag has is therefore the spare width of the following columns, and it is decided by the
`minWidth`s you set:

- Keep the sum of the `minWidth`s (plus 40 px for the action column and the selection column) well
  under the width the table usually gets: a console list in the content column of a 1280 px screen
  has about 1,000 px of floors at most, so every column has room to give.
- `minWidth` is the narrowest a column may get, not its preferred width; the table measures the
  preferred width from the content. Set it to what keeps the value readable (an ID, a date), not to
  the width the column looks good at.

A column moves when its definition sets `movable: true` (off by default). Its header then shows a
grip: dragging it with a mouse or pen lifts the column and drops it between its neighbours, and on
the keyboard the grip takes Arrow Left / Arrow Right and Home / End; every move is announced.
Frozen and `action` columns never move, and a column moves only among the movable columns next to
it. When a move ends the table emits `column-move` with `{ id, from, to, order }`; `tableProps`
listens and saves the new order in the preferences' columns, so it survives a reload with
`preferences: { storageKey }`. A table without `useCollection` reorders its own `columns` array from
`order`. Turn it on where people compare columns side by side (a wide list, a report), not on
every table; the `view/view-table` block offers it as a setting, next to its Columns menu.

- Too many columns to fit with room to spare: hide the secondary ones by default
  (`CollectionPreferences`, `columnVisibility`) or drop them below `--container-sm` with
  `narrow: false`, instead of raising the floors until the row is full.
- Never "fix" a crowded table with `resizable: false`, fixed `width`s on every column or an extra
  `overflow-x-auto` wrapper around the `DataTable`; the table owns its scroll and its widths.

The table scrolls sideways only when it must: when the sum of the floors is wider than its box. A
width is never a reason to scroll. A `width` you declare, and the width a person dragged or saved in
the preferences, is the column's preferred width: when the box is narrower than the row, the other
columns give way to their floors first, then the chosen widths shrink toward theirs. A column that
must never get narrower declares `minWidth` at that width; that is what makes the table scroll on a
narrow screen, so keep it for values that are unreadable when cut (an ID, a date).

The row always fills the table. A table with few columns (a dashboard card with Host, Service and
Requests) splits the whole width between its text columns, Host and Service, while Requests stays as
wide as its figures, whatever the person drags: narrowing a column gives
its width to the columns after it, the last column always ends at the table's edge, and when every
column has a chosen width they grow and shrink together in proportion to those widths. The
table's end edge is not a divider: while the table fits, the last column has no handle there, and
the person resizes it from the divider on its start side, which follows the pointer. Do not add a
handle or a spacer column to get one back. Do not
narrow a short table by hand (a fixed `width` on every column, a `max-w-*` on the `DataTable`) to
make it look compact; give it a narrower card or column in the page grid instead.

Pass
`:data` and a plain `DataTablePagination` by hand only for a short, static table with no filter (a settings
sub-list).

```vue applications-table.vue
<script setup>
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
</script>

<template>
  <DataTable
    :data="applications"
    :columns="columns"
    row-key="id"
    sortable
    :bordered="false"
    max-height="100%"
    class="h-full"
    @row-click="openApp"
  >
    <template #cell-status="{ value }">
      <TableCellStatus
        :label="value"
        :severity="statusSeverity(value)"
      />
    </template>
    <template #pagination>
      <DataTablePagination :page-size="8" />
    </template>
  </DataTable>
</template>
```

- Each column renders through its `#cell-<accessorKey>` slot with a cell preset (`TableCellStatus`
  here; see Cell recipes). Every cell preset and toolbar control is its own import
  (`@aziontech/ui/table-cell-status`, `@aziontech/ui/table-search`, …): the `table` compound
  carries only the structural parts, so a DataTable never needs it.
- In a `lang="ts"` component DataTable is generic over its rows: type the data
  (`ref<Application[]>([])`, `useCollection<Application>(…)`) and every slot scope follows:
  `#cell-status="{ row, value }"` gives `row: Application` and `value: Application['status']`, the
  toolbar's `selectedRows` and the `@row-click` row are `Application` too. A column whose id is not a
  row field (`actions`) gets `value: unknown`. Keep `id` equal to `accessorKey` (or omit it); never
  cast `row as …` or annotate the scope by hand. `TableColumn` comes from `@aziontech/ui/data-table`.
- A template ref on the Table is `ref<TableExposed<Application> | null>(null)` (`TableExposed` from
  `@aziontech/ui/data-table`, typed by the row), which gives `exportCsv`, `reload`, `clearFilters`,
  `getSnapshot` and `setSnapshot`; never declare a local `{ exportCsv(…) }` shape for it.
- `class="h-full"` is a layout utility (allowed on an Azion UI tag): with `max-height="100%"` it lets the
  body scroll inside the table. See "Scroll the body internally".
- `row-key` is the stable id accessor; `@row-click` opens the detail view (see the `@click.stop`
  discipline below so cell controls don't trigger it).
- `sortable` + per-column `sortable: true` turns on the sort affordance for that column.
- `DataTablePagination` in the `pagination` slot (`:page-size`, `:page-size-options`, `v-model:page`) pages
  client-side; without it every row renders. `:bordered="false"` for a flush table inside a `Card`.
- Infinite loading is `DataTableLoadMore` in the `load-more` slot (`:more-rows`, `:loading-more`,
  `@load-more`), the live tail `TableLiveButton v-model`, the search text `TableSearch v-model`.

### Column model

One flat `columns` array, typed `TableColumn[]` so `grow: 2` stays the literal the `columns` prop
takes (untyped, it widens to `number` and `vue-tsc` rejects it). Each column is `{ accessorKey, header }`
plus the options it needs:

```ts list-page.vue
import type { TableColumn } from '@aziontech/ui/data-table'

const columns: TableColumn[] = [
  { accessorKey: 'name', header: 'Name', sortable: true, principal: true },
  { accessorKey: 'repository', header: 'Repository', grow: 2 },
  { accessorKey: 'id', header: 'ID', sortable: true },
  { accessorKey: 'domainName', header: 'Domain Name', grow: 3 },
  { accessorKey: 'status', header: 'Status', sortable: true },
  { accessorKey: 'lastModified', header: 'Last Modified', sortable: true, grow: 2 },
  { id: 'actions', type: 'action', hideable: false }
]
```

- **`principal: true`** marks the emphasized identity column (the name): one per table.
- **`grow: N`** gives a flexible column a larger share of the width (default share is `1`). Use it for
  long-content columns (repository, domain, timestamps).
- **`type: 'action'`** is the trailing actions column; it auto-pins to the right edge. Pair with
  `hideable: false` so CollectionPreferences lists it locked.
- **`sortable: true`** per sortable column (with `sortable` on the root).

### Column widths: the first column is the most important

The columns split the width in proportion to what they hold, and the principal column, first in the
row, always gets the largest share. A reader scans a list by its first column, so that is where the
spare width goes; a short value never sits in a wide empty column at the end of the row.

Every column is one of three kinds:

| Kind        | Columns                                                       | Sizing                                                                  |
| ----------- | ------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Principal   | the name or version a reader opens                            | no `minWidth`, no `grow`: it takes the largest share                    |
| Long text   | repository, domain, description, path, user agent             | no `minWidth`; `grow: 2` only when the text is long and varied          |
| Short value | ID, status, environment, a tag, a date, a short resource name | `minWidth` at the narrowest readable width: the column fits its content |
| Number      | a count, an amount, a size, a percentage, a duration          | `align: 'end'`, no `grow`: the column fits its figures                  |

- **The principal column takes one step more than any other column.** It defaults to `grow: 2`;
  when another column sets `grow: 2`, it becomes `grow: 3`. Leave its `grow` unset so the table
  keeps the order; a `grow` you set on it is kept as it is.
- **A short value fits its content, in every layout.** Give it a `minWidth` and the table measures
  the header and the cells and draws the column at that width. It never takes the spare width while
  a principal, a long-text or a `grow` column is in the row: not beside a flexible column, not when
  every column declares a `minWidth`, and not after a drag frees width. A short value grows only when
  nothing else can: every other column is hidden, or the principal column already reached its cap
  (half the table), so the row still ends at the table's edge.
- **A number never grows.** A count, an amount, a size or a percentage is `align: 'end'`: the
  figures and the header label line up on the end edge, and the column counts as a short value even
  without a `minWidth` (its floor is the header label). Never give it `grow`, a wide `width` or a
  `minWidth` wider than its longest figure: a few digits at the end of a wide empty column read as
  detached from their row.
- **A short name is a short value.** A workload, an application or a project name in a list of
  deployments is a link to another resource, not the row's identity; leave it at the default share
  (or give it a `minWidth`), never `grow: 2`.

```ts deployments.ts
import type { TableColumn } from '@aziontech/ui/table'

const columns: TableColumn[] = [
  { accessorKey: 'version', header: 'Version', principal: true, hideable: false },
  { accessorKey: 'status', header: 'Status', minWidth: 128 },
  { accessorKey: 'workload', header: 'Workload' },
  { accessorKey: 'environment', header: 'Environment', minWidth: 104 },
  { accessorKey: 'requests', header: 'Requests', align: 'end' },
  { accessorKey: 'deployedAt', header: 'Deployed', minWidth: 120 },
  { id: 'actions', type: 'action', hideable: false }
]
```

- **Do:** put the principal column first, leave its `grow` unset, give `minWidth` to every short
  value, align every number to the end, and check at 1280 px and 1536 px that the principal column
  is the widest of the row and no number sits in a wide empty column.
- **Don't:** set `grow: 2` or `grow: 3` on a secondary column to match the principal column, leave a
  short value without `minWidth` at the end of the row where it collects the spare width, give a
  number column `grow` or a wide `width`, or fix the proportions with a pixel `width` on every
  column.

### Toolbar + applied filters

A list page puts its `PropertyFilter` and `CollectionPreferences` **above** the card, bound to
`useCollection` ([List pages](../azion-ui-lists/SKILL.md)). The in-table toolbar below is for a table that is its own small
surface (a drawer, a panel) and does not page through a collection.

The toolbar is a fixed, ordered set of context-aware controls in the `#toolbar` slot; the
applied-filter chips render in `#filters` via `FilterMenu.ChipGroup` (with no `fields`, it reads the
table, labelled by the fields `TableFilter` registers). `TableFilter` takes the `fields`
(`{ id, label, type, options? }`) and holds the applied filters as its `v-model`; it hosts one of the
two filters, picked by data shape: `type="menu"` (the default) is the `FilterMenu` of facets picked
from known values, and `type="property"` is a `PropertyFilter` for typed conditions with operators
(it shows its own tokens, so it needs no chips row). Columns are chosen in `CollectionPreferences`
(`:sections="['columns']"` for columns only), which reads and writes the table's columns from
context. Do not add your own `Badge` to a filter button: `Button` takes no count.
An applied filter is a `Chip` of the default `variant="filled"` (the grey `--bg-selected` fill),
`clickable` to edit it and `removable` to drop it; a value it could still take is `outline`, and
"Add filter" is `dashed`. Never restyle a chip's fill with a class to get one of those looks.

```vue list-page.vue
<template #toolbar>
  <div class="flex w-full items-center gap-(--spacing-xs)">
    <TableFilter />
    <TableSearch
      size="large"
      placeholder="Search..."
      class="flex-1"
    />
    <TableRefreshButton />
    <TableExportButton />
    <CollectionPreferences :sections="['columns']" />
  </div>
</template>

<template #filters>
  <FilterMenu.ChipGroup />
</template>
```

Order from start to end: **Filter · Search (`flex-1`) · Refresh · Export · CollectionPreferences**. `TableSearch`
drives the global filter through the injected table context: it takes no `v-model` (compound API).

### Refresh — the button, when it last updated, and auto-refresh

A list whose rows change on their own (deployments, purges, certificates being issued) offers a
refresh, says when it last loaded, and only refreshes by itself when the reader would expect it to.

```vue list-page.vue
<template #toolbar>
  <div class="flex min-w-0 items-center gap-(--spacing-xs) text-body-sm text-(--text-muted)">
    <span class="shrink-0">Updated</span>
    <TableCellTime :value="updatedAt" />
  </div>
  <TableRefreshButton :loading="refreshing" />
</template>
```

1. **Keep the rows on screen while refreshing.** Pass `loading` to `TableRefreshButton` (it spins
   and cannot fire twice) and keep the table's own `loading` for a first load with nothing to show;
   the skeleton replacing rows the reader was reading is a jump, not feedback.
2. **Say when it last updated**, relative, beside the button: `Updated` plus `TableCellTime`. It
   re-renders every minute and carries the absolute time on its tooltip.
3. **Auto-refresh is off by default on a list** and the reader turns it on (a `Switch` in the toolbar
   or in `CollectionPreferences`). Turn it on by default only on a live view (a deploy in progress,
   real-time events). Interval: 30 seconds or more for a list, 10 seconds for a live view.
4. **Never disturb the reader.** Skip a tick while the tab is hidden
   (`document.visibilityState`), while a row menu, a popover or an edit is open, or while rows are
   selected. A refresh never moves focus, resets the scroll, the page, the sort or the selection.
5. **Refresh once after the reader's own change** (create, delete, a bulk action), then fall back to
   the rules above.
6. **A failed refresh keeps the stale rows** and says so in an `Alert` above the table
   (`Could not refresh. Showing data from 2 minutes ago.`) with **Try again**; auto-refresh stops until a
   refresh succeeds. A failure is the only refresh outcome a screen reader hears.

`examples/data-table/refresh.vue` is the reference.

### Scroll the body internally — never the page

A full-height index scrolls its own **body** while the toolbar/header stay pinned. Do it with a height
chain, not a fixed pixel height:

```vue list-page.vue
<section class="flex min-h-0 flex-1 flex-col">
  <Card :padded="false" class="h-full">
    <template #default>
      <Table … max-height="100%" class="h-full">…</Table>
    </template>
  </Card>
</section>
```

`min-h-0` on the flex parent (so it can shrink), `h-full` down the chain (`Card`, then `Table`), and
`max-height="100%"` on the `Table`: the body scrolls inside, the toolbar and column headers don't move.

### Empty, no match and failed: the state fills the table

While a state replaces the rows (empty, no match, a failed load; never loading), `DataTable` sets
`data-empty` on its root and grows to the height its flex column parent gives it: the column headers stay
at the top, the pagination band at the foot, and the state centres in the space between. In a parent
with no height the table keeps its content height, so nothing changes where the page does not pass one.

A page whose main content is the table passes the height: every wrapper from the page root down is a
flex column with `flex-1`, and the section around the `Card` grows only while the list is empty, so a
short list never stretches ([List pages](../azion-ui-lists/SKILL.md)):

```vue list-page.vue
<section
  :data-empty="empty || undefined"
  class="flex min-h-0 flex-col data-[empty]:flex-1"
>
  <Card :padded="false" class="flex-1">
    <template #default>
      <DataTable v-bind="tableProps" :bordered="false" />
    </template>
  </Card>
</section>
```

`empty` is `status === 'empty' || status === 'no-match'` from `useCollection`, false while loading.

### Narrow boxes — the grid scrolls sideways; stacked rows are opt-in

On a phone, in a drawer or in one pane of a split view, a console table keeps its grid and scrolls
sideways inside its own viewport (the page never scrolls sideways). This is the default and what the
Azion console does on an iPhone: the reader keeps the column headers and compares rows across them.

```vue list-page.vue
<DataTable :data="rows" :columns="columns" row-key="id" />
```

`stackable` opts a data-driven table into **stacked rows**: below `--container-lg` (552 px) of its own
box it sets `data-stacked` and renders each row as a card. The checkbox, the principal column and the
actions share the first line, and every other column becomes a line of **label · value** (the column
`label` or `header`). The column headers stay in the DOM, visually hidden, for screen readers.

- Set `stackable` only for a short list read one record at a time on a narrow, phone-first surface (a
  marketing listing, a summary list in a side panel). Never on a resource index, a deployments list, a
  log or anything compared across columns.
- With `stackable`, keep `principal: true` on the column that names the row (it is the card title) and
  give a column `label` when its `header` is a slot, so the stacked line has a label.
- The toolbar is a container too (`@container/table`): below `@md` of the table the toolbar slot
  drops under the title and wraps. Keep `TableSearch` `flex-1` so it takes the free line.
- A hand-composed table (`Table.Header` / `Table.Row` without `columns`) never stacks.

### Thousands of rows — `virtual`

A table that must show every row at once (a log, an export preview) with more than a few hundred rows
sets `virtual`: only the rows in view (plus 8 above and below) render, the rest are space, so 10,000 rows
mount and scroll fast. The viewport scrolls within `max-height` (40rem when unset); a row counts 48 px
until the first row is measured. The root keeps `aria-rowcount` and every row its
`aria-rowindex`. A paged list does not need it: page instead.

```vue logs-page.vue
<DataTable :data="logLines" :columns="columns" virtual max-height="32rem" />
```

### Density, wrapped lines and stripes

`density="compact"` shrinks the body rows, `wrap-lines` lets cell text (and any `truncate` inside a
cell) wrap instead of ellipsizing, `striped` shades every other body row. They are the person's choice,
not the page's: let `CollectionPreferences` set them through `useCollection` instead of hard-coding them.

### Selection in a narrow box

In the stacked layout (`stackable`) the column headers are hidden, so the table renders a visible,
labelled **Select all rows** checkbox above the stacked rows. Nothing to configure; do not add your own.

### Order that matters — `reorderable`

When the order of the rows **is** the data (rules that run top to bottom, a fallback list, steps), set
`reorderable` and bind `v-model:data`. Each row gets a grip: drag it, or focus it and press Arrow Up,
Arrow Down, Home or End. Every move is announced (`Moved Block unknown bots to position 2 of 5.`),
focus stays on the moved row's grip, and the table emits `reorder` with `{ from, to, row }` for the
save call.

```vue rules-page.vue
<DataTable
  v-model:data="rules"
  :columns="columns"
  row-key="id"
  reorderable
  aria-label="Rules, in the order they run"
/>
```

- Reordering a sorted view means nothing, so the grips lock while a sort is applied and say why.
  Do not offer a sort on a table whose order is the data.
- Save the order the way the rest of the screen saves (a `SaveBar`, or at once with the async-submit
  toast), not silently on every move.
- Name the table after the order (`Rules, in the order they run`), so the position in each grip's
  name has a meaning.

## Cell recipes

Render each column with `#cell-<accessorKey>` (`#cell-actions` for the action column). The recurring
cells are **presets** (`TableCellLink`, `TableCellId`, `TableCellStatus`, `TableCellTags`,
`TableCellTime`, `TableCellActions`), each imported from its own entry
(`@aziontech/ui/table-cell-<name>`, not attached to the `Table` compound): use them instead of re-typing the markup, so a cell type looks
identical across every table. `examples/table/cell-presets.vue` shows all of them in one table.

### Principal / name cell — icon + truncate + hover-underline

```vue list-page.vue
<template #cell-name="{ value, row }">
  <div class="flex min-w-0 items-center gap-(--spacing-xs)">
    <i
      :class="presetIcon(row.preset)"
      class="shrink-0 text-[1.15em]"
      aria-hidden="true"
    />
    <span class="truncate cursor-pointer hover:underline">{{ value }}</span>
  </div>
</template>
```

`min-w-0` on the wrapper + `truncate` on the label so a long name ellipsizes instead of overflowing; the
leading glyph is `shrink-0`.

### Truncated text: the full value on hover

**Text a cell cuts off shows its whole value in a tooltip.** An ellipsis hides part of the value, so
the reader must be able to read the rest without opening the record. `Table` and `DataTable` do it
for you: hovering any `truncate` (or `line-clamp-2`) element inside a cell, header cells included,
opens a tooltip with its full text after the usual 200 ms delay, and only when the text is really
cut off: a value that fits shows nothing.

- **Put `truncate` on the element that holds the text** (`<span class="min-w-0 truncate">`), not on
  the cell or a wrapper with other content, so the tooltip reads exactly the value.
- **Never add a `title` or your own `Tooltip` for the same text.** The table already shows it, and a
  second hint stacks on the first. A preset with its own tooltip (`TableCellLink`'s "Open …", which
  names the full label) keeps it, and the table stays out of its way.
- **Touch has no hover**: the person reads the full value on the record's page, or turns on wrapped
  lines (`wrap-lines`) in the preferences.

**Name the whole, not one of its parts.** The principal column carries the unit a reader owns,
recognises and can open: the workload, the project, the account. It does **not** name an artifact
that unit happens to contain, with a second column beside it chipping that artifact's kind: that
spends two columns and two chips to say what the reader was not looking for. The contained thing
belongs on the record's own page, and its kind stays available as a **filter field**.

**A leading glyph that is the same on every row names the COLUMN; one that varies names the VALUE.**
Both are legitimate and they do different jobs: a per-row product mark tells rows apart, a constant
mark tells the reader what the column holds. What is never legitimate is a constant glyph you cannot
explain: if it varies with nothing and identifies nothing, it is decoration in the row's most
valuable space. A decorative glyph is `aria-hidden`; when it is the only thing carrying a fact (the
row's kind, say), that fact also needs a visually-hidden label, or it exists for sighted readers
only.

### Tag / chip cell + status-severity cell

The **state** of a resource is a `StatusIndicator` (in a cell, `TableCellStatus`, below); a
**category** or a **result** is a `Tag`. Both map the value to a semantic `severity`: **never a raw
color**.

**One coloured mark per row.** A row where three columns are coloured has no emphasis left to spend
on the one fact a reader scans the list for. The state is the dot and word of `TableCellStatus`;
render every other enumerable value as a glyph plus plain text, with two exceptions the console
uses: one **category** chip (the environment, below) and one **marker** tag on the version that is
live (`Current`). If two chips both survive that test, check whether they are restating one fact.

The one highlighted value of a set (the `Owner` role among Admin / Member) is
`variant="highlight"`, the orange tint; an `Inactive` state is `neutral`, never `danger`: nothing
failed.

**A CATEGORY chip is one tag in one severity.** A category says _which kind_, not _how it
is going_: an environment, a type, a tier. Branching its colour (`Production` blue, everything else
grey) makes the tag carry a second meaning the reader has to learn, and it competes with the status
colour that earned the row's attention. The tag's **name** is what distinguishes the values, so the
severity is a constant. Draw it with **`TableCellCategory`** (`@aziontech/ui/table-cell-category`):
it is that constant, neutral and quiet, so two lists can never drift into two palettes. Give it the
`label` and, when the column has one, an `icon` shared by the column.

Reserve the branching severity for genuine status (`success` / `danger` / `warning`), where the
colour _is_ the information.

```vue list-page.vue
<template #cell-environment="{ value }">
  <TableCellCategory
    :label="value"
    icon="az az-layers"
  />
</template>
```

A status cell is `TableCellStatus` (below). The lint rule `azion-ui/prefer-table-cell-category`
reports a `Tag` with no `severity`, or a constant one, inside a `#cell-*` slot of `DataTable`, so
a category chip cannot slip back in as a bare `Tag`.

**A short type code is plain text, not a tag.** A value every row has and that is already a short
code (a DNS record type: `A`, `AAAA`, `CNAME`, `MX`, `TXT`) reads as text in a `truncate` span, the
way Cloudflare, Route 53, Vercel and Google Cloud DNS show it; a chip around it, `TableCellCategory`
included, adds weight to every row and says nothing the letters do not. The DNS zone records table
renders its Type column this way (decision F14-OD-3).

**A boolean column is not a Yes / No chip.** A flag the API returns as `true` / `false` (`active`,
`is_default`, `secret`, `debug`) becomes one of three things:

- **The row's status**, when the flag is what the reader scans for: `active` renders as the Status
  column, `Active` / `Inactive` through `TableCellStatus`, never as a second chip.
- **A marker on the rows where it is true**, when it is true on few rows: a `Default` or `Current`
  tag beside the name, and nothing on the others.
- **Nothing in the table**, when it is false (or true) on almost every row: it stays in the detail
  page, and in the filter as a property when someone searches by it.

Never a column of `Yes` and `No`, a `true` / `false` text, or a chip per value.

**A code is not a label.** A cell never prints an API code (`azion_js`, `read_only`): one typed map
per code set gives the label, and the same map feeds the filter options and the form (rule
`azion-ui-api-data`).

### Cross-resource link — `TableCellLink`

A name that opens **something other than this row** (the workload a deployment belongs to, the
function an instance runs, the site a domain serves) is `TableCellLink`, in a table cell and in a
detail panel alike. It carries three rules, and each is a real bug when a hand-made copy skips one:

1. **Every external mark says where it goes.** The glyph announces the name leaves; the **tooltip
   names what it leaves for**, so the reader decides before the click. In-app (`to` plus
   `destination`) reads `Open <name> in <Module>`; off-app (`href`) reads `Open <name> in a new tab`
   and adds a visually hidden `(opens in a new tab)`.
2. **The mark is a fixed 12px `az-external-link`**, never sized from the text around it.
3. **No destination, no mark, no tooltip.** Without `href` or `to` it renders plain truncating text.

```vue list-page.vue
<template #cell-workload="{ row }">
  <TableCellLink
    :label="row.workload.name"
    :to="`/workloads/${row.workload.id}`"
    destination="Workloads"
  />
</template>
```

- `to` renders the app's registered `RouterLink`; with no router it falls back to a plain `href`.
- It is `--text-default` with no underline at rest and underlines on hover only, and it stops the
  click so the row's `@row-click` does not fire.
- **Outside a table it reads the same** (LNK-2): a reference to an internal resource in a
  `KeyValueList.Item` or a summary fact (the deploy summary, a details card) stays
  `--text-default`, no underline at rest, underlined on hover, never the link colour. Never add an
  underline at rest with a class or a wrapper. It carries the muted glyph of
  its resource type in `icon`, the same glyph the resource carries in the topology and the menu:
  `az az-server` for a service, `az az-box` for a resource, `az az-inbox` for a storage bucket,
  `az az-globe` for a domain, `az az-github` for a repository. A domain there keeps its external
  mark and takes `copyable` instead of a hand-placed `CopyButton`. A name too long for the row wraps
  in full there (a fact is never cut), while in a table cell it stays on one line.
- **A version of a resource is a tag that opens it** (LNK-2): the version a deployment uploaded to
  (a storage version, a function version) sits after the resource name as a neutral `Tag` with
  `az az-tag` and `href` set to the resource at that version (the Tag renders as the link), an
  `aria-label` naming both (`Version <version> of <name>`) and a tooltip `Open <name> at version
  <version>`. Never muted mono text after a `·`, which reads as metadata and opens nothing, and
  never a hand-made anchor around a Tag.
- A provider or resource-type glyph before the name (the GitHub mark of a repository, the workload
  glyph of a workload) is `icon="az az-github"` / `icon="az az-workloads"`: muted, outside the
  link, hidden from screen readers. Never a hand-written `<i>` beside the preset.
- A name that opens something on this screen instead of an address (a setting, a rule, an account,
  a folder that lists its files) is `TableCellLink` with `clickable`: a button that reads like
  every other name (default text, the muted glyph, underline on hover) and emits `click`; `active`
  marks the open one with `aria-current`. Never `Button variant="link"` for a name in a table or a
  list: the link colour is for an action inside running text, and it makes one column read as two
  kinds of thing.
- A cell with no value whose fix is an action (`Connect Git repository` in an empty Repository
  column) is `Button variant="link"` that emits an event (`connect-repository`): it is not a name,
  so the link colour is what tells it apart from the names above and below it, and the app decides
  where the event goes. `TableCellLink` would give it a name's tooltip
  (`Open Connect Git repository`), and a `Link` with a placeholder `href="#…"` goes nowhere. The
  same rule holds for an empty fact in a summary card or a `KeyValueList` (Source with no
  repository yet): the action fills it. A value that exists and opens something (a deployment, an
  organization, a website, a domain) is `TableCellLink` there as well, never a blue `Link`: outside
  a table it sizes to its content, so it sits in a `KeyValueList.Item` or a `SummaryFact` with no
  wrapper. A standalone call to action under the facts (Add custom domain, View customer profile)
  stays a `Link`.
- Do not re-type its markup per call site. The hand-made copies drift on every axis at once (glyph,
  icon size, underline at rest, tooltip or none), and a `Tooltip` trigger in a flex cell needs
  `shrink!` to let the name truncate, which the preset already sets.

### Domain cell — `TableCellLink` with `more` and `copyable`

The copy button never sits flush against the domain (its x-position would then vary per row with
the domain's length). `copyable` pins it to the cell's end edge, the link truncates and the cell
fills its column, so every copy button lines up. `more` puts the other domains behind a `+N`
`OverflowCount`:

```vue list-page.vue
<template #cell-domains="{ row }">
  <TableCellLink
    :label="row.domains[0]"
    :href="`https://${row.domains[0]}`"
    :more="row.domains.slice(1).map((label: string) => ({ label, href: `https://${label}` }))"
    :noun="{ one: 'domain', other: 'domains' }"
    copyable
  />
</template>
```

The value keeps its order under `dir="rtl"` (`dir="auto"` on the name). Use this on **every** list
that shows a domain; four lists each with their own copy is how one ends up without the copy button.

### "+N" overflow — `OverflowCount`, not a wrapped list

When a cell holds a primary value plus more of the same kind, show the primary and an
`OverflowCount` (`@aziontech/ui/overflow-count`) with the hidden ones. It is the overflow rule of
`/azion-ui-ux-heuristics` built once: a chip named `Show all <n> <noun>`, a popover with the summary
(`12 domains`, `10 of 34 domains`), a search box past 7 items, Load more in batches of 10, a no-match
line quoting the query, a polite status region, and a reset when it closes. Pass only the hidden items
and a `noun`; an item with `href` opens in a new tab, and the `item` slot takes a router link.
`TableCellLink` (`more`) and `TableCellTags` already use it.

### Tags — `TableCellTags`

A list of tags shows as many as fit the cell and moves the rest behind `+N`; it measures itself, so
the same column reads well at every width. Tags are neutral (a category, not a status).

```vue list-page.vue
<template #cell-tags="{ value }">
  <TableCellTags :items="value" />
</template>
```

### Identifier — `TableCellId`

An ID, token or other copyable value uses the **text-then-copy** shape with the copy button pinned to
the end edge, named after what it copies (`resource="workload"` → `Copy workload ID`):

```vue list-page.vue
<template #cell-id="{ value }">
  <TableCellId
    :value="value"
    resource="workload"
  />
</template>
```

### Status — `TableCellStatus`

```vue list-page.vue
<template #cell-status="{ value }">
  <TableCellStatus
    :label="value"
    :severity="statusSeverity(value)"
    :loading="value === 'Deploying'"
  />
</template>
```

`TableCellStatus` draws a `StatusIndicator`: a dot in the severity colour beside the word. A state
that ends on its own (`Deploying`, `Building`) passes `loading`, which turns the dot into a spinner;
a list never pulses (`live` belongs to the one status in a detail header). `statusSeverity` is one
shared helper per status set (see the chip rules above). An empty value renders a muted dash.

**State or result.** A state is what the resource is now and can change: `Active`, `Inactive`,
`Failed`, `Deploying`, `Paid`, `Open`, `Expired`. It is `TableCellStatus`. A result or a category
is a word about what happened or what kind of thing it is: `Allowed`, `Blocked`, `Clean`,
`Suspicious`, `Production`, `Owner`, `Organization`. It is a `Tag` with `size="medium"`, never
`TableCellStatus`, so the dot stays the one sign of a state across every list.

### Last modified — `TableCellTime`

A "Last modified" / "Updated" / "Deployed" column shows **a relative time** ("2 hours ago"), never a
raw absolute date. Two shapes, both from the console:

- **Who and when are separate facts** (a deployments list, a resource index whose reference shows a
  `Last Editor` column): a `Last Editor` column with an `Avatar` and the person's name in its cell slot,
  then the time column with `TableCellTime` and no `author`.
- **One column** where the screen has room for only one: `TableCellTime` with `author`, which puts the
  author's avatar before the time.

With `author`, the name is on the avatar's tooltip (an email reads as a name: `jane.doe@example.com` → `Jane Doe`); the absolute
time is on the time's tooltip and in visually hidden text, so a screen reader hears both. Every
mounted cell shares one minute clock, so "just now" turns into "1 minute ago" without a reload.
Where the text must not depend on when it renders (an example, a test, a server render the browser
hydrates), set `now` on the app's `ConfigProvider` and count the sample dates back from that constant
(`const NOW = Date.UTC(2026, 10, 10, 12)`, `new Date(NOW - 2 * HOUR)`); every cell then reads it
instead of the clock. Never build sample dates from `Date.now()` / `new Date()` in setup: the server
and the browser read different clocks, so hydration mismatches across a minute boundary.

```vue list-page.vue
<template #cell-updatedAt="{ row }">
  <TableCellTime
    :value="row.updatedAt"
    :author="row.updatedBy"
  />
</template>
```

### Actions — `TableCellActions`

The trailing `type: 'action'` column renders `TableCellActions`: an outlined ellipsis trigger named
`Actions for <row name>` (so a screen reader's button list tells the rows apart) opening a
`DropdownMenu`. Destructive options go in their own last `DropdownMenu.Group`. Give the column a
visually hidden header (`#header-actions` → `<span class="sr-only">Actions</span>`).

```vue list-page.vue
<template #cell-actions="{ row }">
  <TableCellActions
    :name="row.name"
    @select="(event, value) => onRowAction(event, value, row)"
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
      />
    </DropdownMenu.Group>
  </TableCellActions>
</template>
```

`@select` follows the Azion UI event contract `(event, value)`. Any interactive control in a
**non-action** cell of a row-clickable table needs `@click.stop`; the presets already stop theirs.

## How to check it works

- Table is data-driven: `:data` + `:columns` + `row-key`, rows via `#cell-<key>`, no hand-built `<tr>`.
- A table that lists a collection is bound with `v-bind="tableProps"` from `useCollection`; filters, sort, page and selection are not kept in loose refs.
- More than a few hundred rows on one screen: `virtual` with a `max-height`; otherwise paginate.
- Density, wrap and stripes come from the saved preferences, not hard-coded per page.
- Columns resize (no `resizable: false` without a reason) and the widths are saved: `tableProps`
  with a `storageKey`, or `@column-resize` kept in `localStorage`.
- Dragging a divider to the end of the row at the usual width adds no horizontal scroll and keeps the
  last columns in view: the sum of the `minWidth`s leaves room under the table's box.
- Saved widths never cause a scroll: with a wide width saved for a column (or `width` on several),
  the table still fits its box at the usual width; it scrolls only when the floors do not fit.
- The row never ends before the table: narrow every column of a short table one after another and
  widen the window; the columns still reach the table's end edge.
- Exactly one `principal: true` column; the actions column is `{ type: 'action', hideable: false }`.
- The principal column is the widest column of the row at 1280 px and 1536 px; no secondary column
  sets a `grow` equal to or above it.
- Short values (ID, status, environment, dates, short resource names) carry a `minWidth` and fit
  their content; `grow: 2` only on long, varied text; no fixed pixel widths.
- Toolbar order: Filter · Search (`flex-1`) · Refresh · Export · CollectionPreferences; `#filters` holds `FilterMenu.ChipGroup` (menu kind).
- Body scrolls internally: `min-h-0 flex-1` parent, then `Card h-full`, then `Table max-height="100%" class="h-full"`; the page doesn't scroll.
- An empty or filtered-to-nothing table on a list page reaches the bottom of the page with its state centred; the same table with rows is as tall as its rows.
- Principal column names the **whole** (the unit a reader owns and opens), not an artifact inside it with a second column chipping that artifact's kind.
- Every name that leaves the screen is `TableCellLink` (12px `az-external-link`, a tooltip naming the destination, underline on hover, **no mark** without a destination); no hand-made copy.
- Only **one** status per row, as `TableCellStatus` (plus at most one category chip and a `Current` marker), and a category chip is a `TableCellCategory`, never a branching `Tag`: branching colour is reserved for real status.
- Domain cell = `TableCellLink` with `copyable` (and `more` for the other domains); copy buttons align across rows.
- In a 320 px box the grid scrolls sideways inside the table (no `stackable` on a console list) and the toolbar wraps.
- Measured at a narrow viewport: **zero** cells where `scrollWidth > clientWidth` (catches a link wrapper that cannot shrink, which looks fine when wide).
- Every copyable ID or token is `TableCellId`: text then a copy button pinned to the end, named after what it copies.
- "Last modified" / "Deployed" cell = `TableCellTime` (relative time, `author` only when there is no `Last Editor` column); no raw absolute date.
- Cut-off cell text shows its full value in the table's tooltip on hover; no `title` or extra `Tooltip` repeats it.
- Overflow is an `OverflowCount` (`+N` with summary, search past 7, Load more), or `TableCellTags` for tags; never a wrapped inline list.
- Status via `TableCellStatus :severity` (a `StatusIndicator`, with `loading` for a state that ends) from one shared helper; a result or a category is a `Tag`, never a raw color; long text `truncate`s inside `min-w-0`.
- An empty value whose fix is an action (`Connect Git repository`) is `Button variant="link"` that emits an event, in a cell, a `KeyValueList` or a summary card; never a `Link` with a placeholder `href`.
- Row actions are `TableCellActions :name` (trigger named after the row), destructive options in their own last group.
- A list whose rows change on their own: `TableRefreshButton :loading` keeps the rows, an `Updated` time sits beside it, and auto-refresh follows the six refresh rules.
- Order that is data: `reorderable` + `v-model:data`; no sort offered on that table.
- Interactive controls in non-action cells use `@click.stop` when the table has `@row-click`.

## Related

- [Showing API data](../azion-ui-api-data/SKILL.md): a cell that holds another resource's ID shows its name (`TableCellLink`),
  and every shape the API sends has one typed formatter.
- [Forms](../azion-ui-form/SKILL.md): form layout & accessibility (the create/edit view a table's "New" button opens).
- [Loading, empty and error states](../azion-ui-states/SKILL.md): the loading / empty / error states a table must render.
- `/azion-ui-final-polish`: final rhythm/alignment pass over the assembled table.
