# Table examples

> Every example of [Table](../table.md).

Each example ships in `@aziontech/ui`: open its file for the code.

## Default

Use the compound API when a cell needs custom content: build the table by hand from `<Table.Header>` / `<Table.Row>` / `<Table.HeadCell>` / `<Table.Cell>`. The result is an ordinary table, the same as the data-driven API, but you control every cell. Otherwise prefer `:data` + `:columns`.

File: `examples/table/default.vue`

## States

### Loading

Use `loading` while the rows load: it draws the shared loading row under the header and sets `aria-busy` on the table, so the page keeps its header while it waits.

File: `examples/table/loading.vue`

### Empty

Use `empty-title` and `empty-description` for a composed table with no rows: they render the shared no-data state under the header, in a row of the table body.

File: `examples/table/empty.vue`

### Error

Use `error` when the load failed: it shows the message with Try again under the header; the table emits `retry` and the app loads the rows again.

File: `examples/table/error.vue`

## Behavior

### Clickable names

Use `TableCellLink` with `clickable` for a name that opens something on this screen (an editor, a drawer, a picker) rather than an address: it renders the name as a button that reads like the other names, default text with a muted glyph and an underline on hover, and emits `click`; `active` marks the one that is open with `aria-current`. Never `Button variant="link"` for a name in a table: the link colour is for an action inside running text.

File: `examples/table/clickable-names.vue`

## Compositions

### Cell presets

Use these cell presets for every resource list, here a list of workloads: `TableCellLink` for a name that opens another screen (tooltip names the destination), for a repository with its provider glyph before the name (`icon="az az-github"`, muted and outside the link) and for a domain with its `+N` overflow and a copy button pinned to the end edge, `TableCellId` with a copy button, `TableCellStatus` (one semantic chip per row), `TableCellCategory` (the environment as one neutral chip that never takes a status colour, a dash when there is none), `TableCellTags` showing as many tags as fit and `TableCellTime` (avatar plus relative time counted from the `ConfigProvider`'s fixed `now`, the absolute time on the tooltip and for screen readers); the row menu is `ResourceActions`, named after the row.

File: `examples/table/cell-presets.vue`
