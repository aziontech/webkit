# Tree examples

> Every example of [Tree](../tree.md).

Each example ships in `@aziontech/ui`: open its file for the code.

On this page: [Default](#default) · [Sizes](#sizes) · [States](#states) · [Content](#content) · [Behavior](#behavior)

## Default

Use a tree for nested records such as the objects of a bucket: here a file tree three levels deep, with glyphs and size descriptions. Two folders are seeded in `v-model:open-keys`; the chevron and ArrowRight / ArrowLeft fold the rest.

File: `examples/tree/default.vue`

## Sizes

### Sizes

The whole `size` scale side by side, which sets the row density: `small` (24px rows) for dense file explorers, `medium` (32px, the default) for most panels, `large` (40px) for touch or roomy panels. Height, padding, label type and indentation step together.

File: `examples/tree/sizes.vue`

## States

### Loading

Set `loading` while the first listing loads: the tree renders Skeleton rows in its place and sets `aria-busy` on the root.

File: `examples/tree/loading.vue`

### Empty

Pass an empty `items` array when there is nothing to show yet: the tree shows the default `EmptyState`, titled by `emptyTitle` with `emptyDescription`. Pass the `empty` slot to replace it.

File: `examples/tree/empty.vue`

### Error

Pass the message of a failed load in `error`: the nodes give way to a danger state announced as an alert, never the empty state, with a Try again button that emits `retry` when the app listens to it.

File: `examples/tree/error.vue`

### No match

Set `noMatch` while the app's own filter of `items` leaves no folders: the text replaces the tree, through `ListState`, and is announced once. The filter here starts on a word no folder holds; clear it to bring the tree back.

File: `examples/tree/no-match.vue`

### Load more

Set `moreRows` when the listing has another page: a Load more button after the tree emits `load-more`, and `loadingMore` swaps it for a loading row. A failed page shows `error` with Try again (`retry`). Every state renders through `ListState` and is announced once.

File: `examples/tree/load-more.vue`

## Content

### Custom item

Use the `item` slot to replace the label region of every row, here adding a status `Tag`, and the `actions` slot for an end-aligned `IconButton` per row that opens a `DropdownMenu` of row actions (Download, Copy path, Delete); the last one picked is shown under the tree. The chevron, indentation and row states stay owned by the tree.

File: `examples/tree/custom-item.vue`

## Behavior

### Selectable

Use `selectable` when the person picks one node: activating it writes its id to `v-model:selected-key`, marks the row selected and sets `aria-selected`. The bound id is shown under the tree.

File: `examples/tree/selectable.vue`

### Multi select

Use `selectable="multiple"` when the person picks several nodes: ids go to `v-model:selected-keys` and the tree sets `aria-multiselectable`. Click selects one node, Ctrl or Cmd+click toggles, Shift+click selects the visible range, Space toggles the focused node, Shift+Arrow extends and Ctrl+A selects every visible node.

File: `examples/tree/multi-select.vue`

### Lazy children

Mark a node `lazy` when its children load on demand: it is a parent before they exist. The app listens to `update:openKeys`, sets `loading` on the node while it fetches the listing, then patches `children` in; while loading, the expanded node shows a loading row (Skeleton plus a polite status) and its group is `aria-busy`.

File: `examples/tree/lazy-children.vue`

### Rename

Use `editable` when people rename nodes in place: F2 on the focused node (or the exposed `startRename`, here wired to a per-row `IconButton` in the `actions` slot) turns the label into a field. Enter or blur submits and emits `rename` with `{ item, label }`; Escape cancels. A double-click on a row emits `item-double-click` to open it.

File: `examples/tree/rename.vue`
