# Tree API

> The sections of [Tree](../tree.md) this page holds in full: props, events and slots.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `TreeItem[]` | `[]` | Nodes to render; each is `{ id: string; label: string; icon?: string; description?: string; disabled?: boolean; children?: TreeItem[] }`. A node with a non-empty `children` array is a parent. |
| `selectable` | `boolean \| TreeSelectable` | `false` | Enables selection: `true` or `'single'` writes one id to `v-model:selected-key`; `'multiple'` writes ids to `v-model:selected-keys`. Every treeitem then carries `aria-selected`. |
| `editable` | `boolean` | `false` | Lets the user rename a node in place with F2, or through the exposed `startRename(id)`; the result arrives as the `rename` event. |
| `loading` | `boolean` | `false` | Renders Skeleton rows in place of the tree and sets `aria-busy`. |
| `error` | `string` | `''` | Message of a failed load. Non-empty shows the failed state with a Try again button that emits `retry`; below the nodes when the tree has nodes, in place of the tree when it has none. |
| `moreRows` | `boolean` | `false` | More top-level nodes exist after the last one: a Load more button after the tree emits `load-more`. Lazy children of a node stay on `TreeItem.lazy`. |
| `loadingMore` | `boolean` | `false` | The next top-level nodes are loading: a loading-more row replaces the Load more button, and the tree carries `aria-busy`. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Row density: `small` is 24px rows, `medium` 32px, `large` 40px. Height, padding, type, glyph size and indentation step together. |
| `emptyTitle` | `string` | `''` | Title of the default empty state shown when `items` is empty. Empty uses the locale catalog (`No items`). |
| `emptyDescription` | `string` | `''` | Supporting line under the empty title. |
| `noMatch` | `string` | `''` | Text shown when the app's filter leaves no nodes. Non-empty while `items` is empty shows the no-match state instead of the empty state, so set it only while a filter is applied. |
| `ariaLabel` | `string` | `''` | Accessible name of the tree. Empty uses the locale catalog (`tree.label`, `Tree`), so the `tree` role always has a name. |

Two-way values (`v-model:openKeys`, `v-model:selectedKey`, `v-model:selectedKeys`) are in [v-model](../tree.md#v-model).

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `item-click` | `(event: MouseEvent \| KeyboardEvent, item: TreeItem)` | A node activated: click on its row, or Enter / Space on the focused node. `item` is the consumer's own node object. Fires after `update:selectedKey` when `selectable`. Not fired for a `disabled` node, nor for a click on the chevron, inside the `actions` region or in the rename field. With `selectable="multiple"`, Space toggles selection without firing it. |
| `item-double-click` | `(event: MouseEvent, item: TreeItem)` | A row was double-clicked, to open or preview the node. Not fired for a `disabled` node, the chevron, the `actions` region or the rename field. The two clicks before it still fire `item-click`. |
| `retry` | `(event: MouseEvent)` | Try again was pressed in the failed state (`error`); the app repeats the request that failed. |
| `load-more` | `(event: MouseEvent)` | Load more was pressed after the tree (`moreRows`); the app fetches the next top-level nodes and appends them to `items`. Not fired while `loadingMore`. |
| `rename` | `(event: KeyboardEvent \| FocusEvent, payload: TreeRenamePayload)` | An in-place rename was submitted (Enter, or the field losing focus) with a trimmed label that is non-empty and differs from `item.label`. `payload.item` is the consumer's node. Escape, an empty label or an unchanged one closes the field without emitting. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `item` | { item: TreeItem; level: number; expanded: boolean } | Replaces the label region of every row (glyph + label + description). The fallback inside the slot renders `item.icon`, `item.label` and `item.description`. `level` is 1 for top-level nodes; `expanded` is false for leaves. The chevron, indentation, row states and the `actions` region stay owned by the tree. |
| `actions` | { item: TreeItem; level: number } | Trailing per-row controls, end-aligned in the row (e.g. an `IconButton` that opens a `dropdown`). Clicks and keys inside it do not activate the row nor move tree focus. No fallback; when unused, the region is not rendered. |
| `empty` | — | Replaces the default empty state (not the no-match state). The fallback is `list-state`'s `EmptyState` titled by `emptyTitle` with `emptyDescription`. |
