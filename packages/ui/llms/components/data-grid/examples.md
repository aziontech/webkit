# Data Grid examples

> Every example of [Data Grid](../data-grid.md).

Each example ships in `@aziontech/ui`: open its file for the code.

## Default

Use it when people edit many records in place, like a spreadsheet. A customers grid with a text, a select, a number and a boolean column and a read-only ID, the first column frozen. Click a cell or move with the arrow keys, press Enter or start typing to edit, Enter to commit and move down, Escape to cancel; Space toggles Active; Shift with an arrow selects a range that Ctrl+C copies as tab-separated text, and Ctrl+V pastes it back from the top-left cell of another range (a block copied from a spreadsheet works the same way; one value fills the whole selected range).

File: `examples/data-grid/default.vue`

## States

### Readonly

`readonly` while a save runs or for people who may not edit: no editor opens and every cell reads as read-only, while the cursor, the range selection and copy keep working.

File: `examples/data-grid/readonly.vue`

### Empty

When there are no rows yet: the header stays and the `empty` slot (a small empty state by default) shows under it, outside the grid's rows, so `aria-rowcount` stays exact.

File: `examples/data-grid/empty.vue`

## Behavior

### Row selection

When people add rows or remove several at once. `selectable` adds a checkbox column with Select all, bound with `v-model:selected-keys`. The toolbar slot's `add` and `remove` emit `row-add` and `row-remove` with the selected rows, and the page writes the new rows to the `v-model`.

File: `examples/data-grid/row-selection.vue`
