# Transfer List examples

> Every example of [Transfer List](../transfer-list.md).

Each example ships in `@aziontech/ui`: open its file for the code.

## Default

Use a transfer list to pick a subset from a list: two lists with select-and-move and move-all controls. Double-clicking an item moves it to the opposite list and fires `item-double-click`; set `moveOnDoubleClick` to `false` to keep the event and cancel the auto-move.

File: `examples/transfer-list/default.vue`

## States

### Loading

Set `loading` on a list while its items load: that list shows a spinner and is marked busy, every move is locked, and the other list stays interactive. Set it on both lists when both sides load.

File: `examples/transfer-list/loading.vue`

### Disabled

Use `disabled` when the picks cannot change: selection and all move controls are inert.

File: `examples/transfer-list/disabled.vue`

### Error

Pass `error` when a list failed to load: the failed state shows the message with Try again, which emits `retry`, and is announced once. Each list takes this list state contract on its own.

File: `examples/transfer-list/error.vue`

### Empty

Use `empty-title` and `empty-description` to tell the person what an empty list is for, here the target before anything is picked.

File: `examples/transfer-list/empty.vue`

### Load more

Set `more-rows` when a list has another page: a Load more button follows the rows and emits `load-more`. While the page loads, `loading-more` swaps the button for a loading row and marks the list busy; the app appends the page and clears `more-rows` when none is left.

File: `examples/transfer-list/load-more.vue`

## Content

### With options

Use `options` with `v-model:target-keys` when the app holds a list of values: the two lists are derived from the picked values and each row shows its option label, no `#item` slot needed.

File: `examples/transfer-list/with-options.vue`
