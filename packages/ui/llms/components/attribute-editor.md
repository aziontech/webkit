---
title: "Attribute Editor"
description: "An editable list of rows with the same fields, after Cloudscape's attribute editor: key and value pairs (environment variables, headers, metadata) or any set of columns given by a `definition`."
import: "@aziontech/ui/attribute-editor"
structure: monolithic
stability: ga
url: https://design.azion.run/components/attribute-editor
md_url: https://design.azion.run/components/attribute-editor.md
json_url: https://design.azion.run/components/attribute-editor.json
---

# Attribute Editor

> An editable list of rows with the same fields, after Cloudscape's attribute editor: key and value pairs (environment variables, headers, metadata) or any set of columns given by a `definition`. It owns the row anatomy every hand-built editor repeats: a label per cell, one control per cell, a per-cell error under the field, Add and Remove, an item limit, the empty text, focus after add and remove, and a polite announcement of each change.

- Import: `import AttributeEditor from '@aziontech/ui/attribute-editor'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [attribute-editor.json](attribute-editor.json)

A grouped mode lays rows out in groups: without `joinKey` the rows of a group are joined by AND and the groups by OR; with `joinKey` each row carries its own join (`and` or `or`) and the groups are joined by AND, as in the Azion Rules Engine, where every condition after the first says how it joins the one before and a request must match every group. With `reorderable`, rows (and groups) carry a grip and Move up / Move down buttons, so the order itself is part of the value, as in rule criteria evaluated top to bottom. It edits an array and validates nothing itself: the consumer passes `errors`. For tags, `TagEditor` is this editor with the tag rules built in: suggestions, a tag limit, key checks and removal with Undo.

## Usage

```vue
<script setup>
  import AttributeEditor from '@aziontech/ui/attribute-editor'
  import { computed, ref } from 'vue'

  const definition = [
    { key: 'key', label: 'Key', placeholder: 'MY_VARIABLE', required: true },
    { key: 'value', label: 'Value', placeholder: 'my-value' }
  ]
  const items = ref([{ key: 'API_URL', value: 'https://api.example.com' }])
  const errors = computed(() =>
    items.value.map((item) => (item.key ? undefined : { key: 'Key is required.' }))
  )
</script>

<template>
  <AttributeEditor
    v-model:items="items"
    :definition="definition"
    :errors="errors"
    :limit="10"
    add-button-label="Add variable"
    aria-label="Environment variables"
  />
</template>
```

## When to use

- Use AttributeEditor for a short list of same-field rows the person adds and removes inside a form (environment variables, headers). For key/value tags on a resource use TagEditor; to edit many cells of many records in place, spreadsheet-style, use DataGrid; for read-and-act lists use Table.
- Users add, edit and remove a variable number of pairs or tuples: environment variables, request headers, query arguments, labels, metadata.
- Rule criteria: conditions of a group join by their own and or or, and every group must match (`joinKey`); or, without it, conditions that must all match in groups that are alternatives.
- A bulk form where each row has the same two to four fields and a row-level error can occur.
- An ordered list of rows where the order matters (criteria evaluated top to bottom, header precedence): turn on `reorderable`.

## When not to use

- Key and value tags with limits, reserved prefixes and removal of saved tags: use `tag-editor`, which is built on this component.
- A fixed set of named settings on one resource: use `field` controls in a form.
- Many records the user browses, filters and acts on: use `data-table` with row actions.
- Many cells of many records edited in place, spreadsheet-style: use `data-grid`.
- An ordered list of actions whose argument fields change per type: compose it by hand as in the behaviors of the `edit/edit-rule-builder` block.

## Do

- Keep two to four columns; more columns belong in a drawer per row.
- Pass `errors` only after the first Save (rule of the form-validation block), then keep them live while the user fixes the rows.
- Use `minItems: 1` when the form needs at least one row, so the last row keeps its fields and loses its Remove.
- Set `limit` when the backend has one; the component says how many rows are left and disables Add at the limit.
- Replace a cell's control through `cell-<key>` (a `Select` for an operator, a `Switch` for secret) instead of drawing rows by hand; use `row` only when the row needs a layout of its own, and `row-details` when one value needs more fields than its cell holds.
- Type the rows with your own interface (`ref<Header[]>`): `value` in `cell-<key>` and `item` in every slot then carry the field types, so a `Select` or `Switch` binds `value` without `as string` / `as boolean`.
- Name the editor (`ariaLabel`) after what the rows are: "Environment variables", "Request headers".
- Turn on `reorderable` only when the order changes behavior; an unordered list (environment variables) stays without grips.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `empty` is now `emptyTitle`.

## Related

- [tag-editor](tag-editor.md): key and value tags with limits and validation, on top of AttributeEditor.
- [field](field.md): every cell is a `Field` with its label, control and error.
- [input](input.md): the default control of a cell; any control can replace it through `cell-<key>`.
- [button](button.md), `icon-button`: Add and Remove.
- [input-group](input-group.md): the joined control strip each row takes its look from (shared hairlines, outer corners only).
- `edit/edit-rule-builder` (block): its criteria are this component in grouped mode (each condition with its own and or or, AND between groups), with a `Combobox` variable cell.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `definition` | `AttributeEditorColumn[]` | `[]` | Columns of every row: key of the item field, label, placeholder, required. |
| `errors` | `AttributeEditorErrors` | `[]` | Error per cell, aligned with the rows (nested per group in grouped mode). Empty shows none. |
| `addButtonLabel` | `string` | `''` | Label of the Add button. Empty uses the locale catalog. |
| `removeButtonLabel` | `string` | `''` | Accessible name of the Remove button, followed by the row number. Empty uses the locale catalog. |
| `addGroupLabel` | `string` | `''` | Label of the Add group button in grouped mode. Empty uses the locale catalog. |
| `emptyTitle` | `string` | `''` | Text shown when there are no rows. Empty uses the locale catalog. |
| `limit` | `number` | `undefined` | Most rows allowed (per group in grouped mode); Add is disabled at the limit and the rows left are announced. |
| `groupLimit` | `number` | `undefined` | Most groups allowed in grouped mode. |
| `minItems` | `number` | `0` | Fewest rows kept; rows at the minimum lose their Remove button. |
| `newItem` | `() => TItem` | `undefined` | Builds a new row. Unset creates an item with an empty string per column key. |
| `itemRemovable` | `(item: TItem) => boolean` | `undefined` | Hides Remove on the rows it returns false for. Unset makes every row removable. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Size of the default controls and the Remove button, on the 28 / 32 / 40 rhythm. |
| `disabled` | `boolean` | `false` | Disables every control, Add and Remove. |
| `addDisabled` | `boolean` | `false` | Disables Add only, for example until the last row is filled in. |
| `reorderable` | `boolean` | `false` | Shows a grip and Move up / Move down on every row (and every group in grouped mode) when there is more than one; rows move by dragging the grip, with the buttons, with Arrow Up / Arrow Down on the grip or Alt+Arrow Up / Alt+Arrow Down anywhere in the row. The new order goes out through v-model. |
| `joinKey` | `string` | `''` | Grouped mode: the row field that holds how the row joins the one before (`'and'` or `'or'`, the Rules Engine `conditional`). Set, every row after the first shows its own join as a button that switches it, the first row of each group keeps `null`, and each group's Add becomes an And and an Or button, and the groups are joined by and. Empty joins every row by and, and the groups by or. |
| `ariaLabel` | `string` | `''` | Accessible name of the list of rows. |

Two-way values (`v-model:items`, `v-model:groups`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `add` | `(event: MouseEvent, detail: { index: number; groupIndex?: number })` | After a row is added; `groupIndex` only in grouped mode. |
| `remove` | `(event: MouseEvent \| KeyboardEvent, detail: { index: number; item: TItem; groupIndex?: number })` | After a row is removed. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `row` | { item, index, groupIndex, errors, update, remove, removable, removeLabel, move } | Replaces the whole row; the column header and the reorder controls are not drawn. `remove` takes the activating event (`@click="remove"`); `move(event, offset)` moves the row when `reorderable` is on. |
| `row-actions` | { item, index, groupIndex, remove, removable, removeLabel } | Replaces the Remove button at the end of a default row (for example Remove / Undo that marks a row instead of deleting it). `remove` takes the activating event. |
| `row-details` | { item, index, groupIndex, errors, update } | Labelled fields under the cells of a default row, for a value that needs more than one field (for example the rate and the burst of a limit). They start and end on the cells' edges at every width; a row whose slot draws nothing takes no space. `update(key, value)` writes a field of the row. |
| `empty` | — | Replaces the empty text. |
| `actions` | — | Extra buttons after Add (for example Upload or Paste .env). |
| `info` | — | Extra help text under the buttons, after the limit text. |
| `limit` | { count, limit, left } | Replaces the limit text in list mode (for example "You can add 3 more tags."). |

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:items` | `TItem[]` | `[]` | `update:items` | Rows in list mode, via `defineModel('items')`. A row added, removed, edited or moved goes out as the new array; unbound, the editor keeps its own rows. |
| `v-model:groups` | `TItem[][] \| undefined` | `undefined` | `update:groups` | Rows in grouped mode, via `defineModel('groups')`: every inner array is a group whose rows are joined by AND and the groups are joined by OR; with `joinKey` each row has its own join and the groups are joined by AND. Setting it (even to `[]`) switches the editor to grouped mode. |

## States

- Visual states: `default`, `empty`, `at limit` (Add disabled), `invalid` (per cell), `disabled` (every control disabled, Add included, and no limit line, since no row can be added)
- `data-size` mirrors `size`; `data-disabled` mirrors `disabled`; `data-mode` is `list` or `grouped`; `data-fit` is the container width (`md`, `xl` or `3xl`) from which the row layout applies (see Responsive)
- `disabled` drops the limit line (part `attribute-editor__limit` in list mode, the line beside each group's Add in grouped mode) and, with it, the `aria-describedby` of Add that points at it.
- Each row carries `data-row` with its index (and `data-group` in grouped mode)
- In grouped mode the first default row of the first group shows `if` at its inline start (a `row` slot draws its own first row), every row after the first of its group a connector with its join (`and` without `joinKey`), and every group after the first a connector above it (`or`, or `and` with `joinKey`); a row's grid carries `data-lead` when it shows a connector or a grip
- With `joinKey` the row connectors are buttons (the word and a `az-refresh` glyph, `data-join` with the word) that switch that row's join between `and` and `or`; a missing join reads `and`. Moving, dragging or removing rows sets the join of each group's first row back to `null`. The group connector is always `and`. With `disabled` every connector is text

## Accessibility

- Keyboard map: Tab moves through the cells of a row, its reorder controls, its Remove, then the next row; Add moves focus to the first control of the new row; Remove moves focus to the same position in the next row, else the previous row, else Add. Enter or Space on a join button switches that row's join and keeps focus on it; the And and Or buttons of a group add a row with that join and move focus to it. With `reorderable`: Arrow Up / Arrow Down on a grip, or Alt+Arrow Up / Alt+Arrow Down on any control of a row, move the row one position inside its group (on a group's grip, the group); focus follows the moved row (the same control, or its grip when that control is now disabled). Drag and drop is a pointer shortcut only; every move is reachable by keyboard and by the buttons.
- ARIA: the rows are a `list` named by `ariaLabel`; each cell is a `Field` whose label is programmatically tied to its control (visually hidden on wide containers, where one header row shows the labels, with the same `*` after a required column's label as the stacked label, and is `aria-hidden`); an error is a `FieldError` referenced by `aria-describedby` and sets `aria-invalid`; each Remove is named by the row's first-column value, "Remove item API_BASE_URL" (or `removeButtonLabel` and the value), and by its position, "Remove item n", only while that value is empty; each grip is a button named "Reorder item n" ("Reorder group n") and described by the hint "Drag, or press Arrow Up or Arrow Down to move."; Move up / Move down are named "Move item n up" / "Move item n down" ("Move group n up" / "down"); groups are `group`s named "Group n"; a join button is named "and, change combinator" ("or, change combinator") with the same text in its tooltip, and the text connectors and `if` are `aria-hidden`; with `joinKey` each group's And and Or buttons are named "Add condition joined by and" (the Add label and the join); the page's one polite live region announces "Item n added", "Item n removed", "Item n moved to position m." ("Group n moved to position m.") and, after a switch, "Item n now joined by or."

## Right-to-left

- Icons: the trash, plus, grip, chevron and refresh glyphs are not mirrored (up and down do not flip).
- Keyboard: only Arrow Up / Arrow Down move rows (vertical, the same in both directions); no left or right handling.
- User data: values stay in their controls, which set no direction of their own.

## Responsive

- Container queries: `@container/attribute-editor` on the root. The cells sit in one joined strip under a shared header once the box can give every column at least 128 px beside the row actions; below that every cell stacks with its own visible label and its own full frame, the connector, grip and row actions share one line above the cells (the connector starts and the actions end on the cells' edges, and a row with nothing to show there has no such line), and rows are divided by a line. In grouped mode every group starts and ends on the editor's own edges and the connector between two groups sits above the second one, at every width. In a stacked grouped row the line of the connector and the row actions takes the connector's 24 px, so the space above it equals the group's inset. The root states which width that is in `data-fit`: `md` (472 px) for a row up to 472 px wide, `xl` (644 px) up to 644 px, `3xl` (876 px) beyond, where a row is 140 px per column (168 px at `size="large"`, whose controls and a Combobox's toggle need the room) plus the row actions (Remove, and the grip and Move up / Move down when `reorderable`) at the control size. Two columns with Remove switch at `@md`; four columns with the reorder controls stack until `@3xl`, so a select in a cell is never squeezed to a few characters.
- Narrow (≤ 640 px or a narrow container): stacked cells, Remove at the end of the row.
- A `Checkbox` or a `Switch` in a cell keeps its own size at every width, at the start of the cell and centered on its height; every other control fills the cell.
- Touch: buttons follow `size`; nothing depends on hover (the Remove and Move tooltips repeat their accessible names). Dragging needs a pointer; on touch the Move up / Move down buttons reorder.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `attributeEditor.add` | Add new item | `addButtonLabel` |
| `attributeEditor.remove` | Remove item | `removeButtonLabel` |
| `attributeEditor.rowAction` | {label} {index} | — |
| `attributeEditor.addGroup` | Add OR group | `addGroupLabel` |
| `attributeEditor.addAndGroup` | Add AND group (with `joinKey`) | `addGroupLabel` |
| `attributeEditor.addAnd` / `addOr` | And / Or | — |
| `attributeEditor.addJoined` | {label} joined by {word} | `addButtonLabel` |
| `attributeEditor.emptyTitle` | No items yet. | `emptyTitle` |
| `attributeEditor.remaining` | You can add {count} more. | `#limit` slot |
| `attributeEditor.limitReached` | You have reached the limit of {limit}. | `#limit` slot |
| `attributeEditor.added` | Item {index} added. | — |
| `attributeEditor.removed` | Item {index} removed. | — |
| `attributeEditor.group` | Group {index} | — |
| `attributeEditor.and` / `or` | and / or | — |
| `attributeEditor.if` | if | — |
| `attributeEditor.changeCombinator` | {word}, change combinator | — |
| `attributeEditor.joinChanged` | Item {index} now joined by {word}. | — |
| `attributeEditor.reorder` | Reorder item {index} | — |
| `attributeEditor.reorderHint` | Drag, or press Arrow Up or Arrow Down to move. | — |
| `attributeEditor.moveUp` | Move item {index} up | — |
| `attributeEditor.moveDown` | Move item {index} down | — |
| `attributeEditor.moved` | Item {from} moved to position {to}. | — |
| `attributeEditor.reorderGroup` | Reorder group {index} | — |
| `attributeEditor.moveGroupUp` | Move group {index} up | — |
| `attributeEditor.moveGroupDown` | Move group {index} down | — |
| `attributeEditor.groupMoved` | Group {from} moved to position {to}. | — |

- Formatting: the rows left go through the plural rules of the active locale.

## Examples

11 examples: Default, Sizes, Empty, Disabled, Custom cells, Row details, Groups, Reorderable, Variables drawer, Rules drawer, Tags. Each one with its summary and code: [attribute-editor/examples.md](attribute-editor/examples.md).
