# Column model and widths

What a column definition says, how the width is shared, and how people resize and move columns.

## The columns array

One flat `columns` array, typed `TableColumn[]` so `grow: 2` stays the literal the `columns` prop
takes (untyped, it widens to `number` and `vue-tsc` rejects it). Each column is `{ accessorKey, header }`
plus the options it needs:

```ts list-page.vue
import type { TableColumn } from '@aziontech/ui/data-table'

const columns: TableColumn[] = [
  { accessorKey: 'name', header: 'Name', sortable: true, principal: true },
  { accessorKey: 'repository', header: 'Repository' },
  { accessorKey: 'id', header: 'ID', sortable: true, minWidth: 128 },
  { accessorKey: 'domainName', header: 'Domain Name', grow: 2 },
  { accessorKey: 'status', header: 'Status', sortable: true, minWidth: 128 },
  { accessorKey: 'lastModified', header: 'Last Modified', sortable: true, minWidth: 120 },
  { id: 'actions', type: 'action', hideable: false }
]
```

- **`principal: true`** marks the emphasized identity column (the name): one per table.
- **`grow: N`** gives a flexible column a larger share of the width (default share is `1`). Use it for
  columns whose text is long and varied (a domain, a description), never for a short value or a date.
- **`type: 'action'`** is the trailing actions column; it auto-pins to the right edge. Pair with
  `hideable: false` so CollectionPreferences lists it locked.
- **`sortable: true`** per sortable column (with `sortable` on the root).

## Column widths: the first column is the most important

The columns split the width in proportion to what they hold, and the principal column, first in the
row, always gets the largest share. A reader scans a list by its first column, so that is where the
spare width goes; a short value never sits in a wide empty column at the end of the row.

Every column is one of four kinds:

| Kind | Columns | Sizing |
| --- | --- | --- |
| Principal | the name or version a reader opens | no `minWidth`, no `grow`: it takes the largest share |
| Long text | repository, domain, description, path, user agent | no `minWidth`; `grow: 2` only when the text is long and varied |
| Short value | ID, status, environment, a tag, a date, a short resource name | `minWidth` at the narrowest readable width: the column fits its content |
| Number | a count, an amount, a size, a percentage, a duration | `align: 'end'`, no `grow`: the column fits its figures |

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
import type { TableColumn } from '@aziontech/ui/data-table'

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

## Resizing

Every column resizes: its header has a drag handle, on by default. Leave it on; set `resizable: false`
only on a column whose width must not change (frozen and action columns never resize). When a drag
ends the table emits `column-resize` with the column id and its new width; `tableProps` listens, keeps
the width in the saved preferences and passes it back as the column's `width`, so with
`preferences: { storageKey }` a resized column keeps its width after a reload. A table without
`useCollection` does the same itself: save the width from `@column-resize` in `localStorage` under a
key unique to that table and merge it into the column's `width`.

A drag never pushes a column out of the table. The dragged column takes its room from the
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

## Too many columns

- Too many columns to fit with room to spare: hide the secondary ones by default
  (`CollectionPreferences`, `columnVisibility`) or drop them below `--container-sm` with
  `narrow: false`, instead of raising the floors until the row is full.
- Never "fix" a crowded table with `resizable: false`, fixed `width`s on every column or an extra
  `overflow-x-auto` wrapper around the `DataTable`; the table owns its scroll and its widths.

## When the table scrolls sideways

The table scrolls sideways only when it must: when the sum of the floors is wider than its box. A
width is never a reason to scroll. A `width` you declare, and the width a person dragged or saved in
the preferences, is the column's preferred width: when the box is narrower than the row, the other
columns give way to their floors first, then the chosen widths shrink toward theirs. A column that
must never get narrower declares `minWidth` at that width; that is what makes the table scroll on a
narrow screen, so keep it for values that are unreadable when cut (an ID, a date).

## A row always fills the table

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

## Moving columns

A column moves when its definition sets `movable: true` (off by default). Its header then shows a
grip: dragging it with a mouse or pen lifts the column and drops it between its neighbours, and on
the keyboard the grip takes Arrow Left / Arrow Right and Home / End; every move is announced.
Frozen and `action` columns never move, and a column moves only among the movable columns next to
it. When a move ends the table emits `column-move` with `{ id, from, to, order }`; `tableProps`
listens and saves the new order in the preferences' columns, so it survives a reload with
`preferences: { storageKey }`. A table without `useCollection` reorders its own `columns` array from
`order`. Turn it on where people compare columns side by side (a wide list, a report), not on
every table; the `view/view-table` block offers it as a setting, next to its Columns menu.
