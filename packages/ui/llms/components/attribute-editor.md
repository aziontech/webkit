# Attribute Editor

> An editable list of rows with the same fields, after Cloudscape's attribute editor: key and value pairs (environment variables, headers, metadata) or any set of columns given by a `definition`. It owns the row anatomy every hand-built editor repeats: a label per cell, one control per cell, a per-cell error under the field, Add and Remove, an item limit, the empty text, focus after add and remove, and a polite announcement of each change. A grouped mode lays rows out as AND groups joined by OR, the shape of rule criteria; with `joinKey` each row carries its own join (`and` or `or`) as in the Azion Rules Engine, where every condition after the first says how it joins the one before and the criteria are joined by OR. With `reorderable`, rows (and groups) carry a grip and Move up / Move down buttons, so the order itself is part of the value, as in rule criteria evaluated top to bottom. It edits an array and validates nothing itself: the consumer passes `errors`. For tags, `TagEditor` (see its Purpose) is this editor with the tag rules built in: suggestions, a tag limit, key checks and removal with Undo.

- Import: `import AttributeEditor from '@aziontech/ui/attribute-editor'`
- Category: input · Surface: app · Structure: monolithic
- API as JSON: [attribute-editor.json](attribute-editor.json)

## When to use

- Use AttributeEditor for a short list of same-field rows the person adds and removes inside a form (environment variables, headers). For key/value tags on a resource use TagEditor; to edit many cells of many records in place, spreadsheet-style, use DataGrid; for read-and-act lists use Table.
- Users add, edit and remove a variable number of pairs or tuples: environment variables, request headers, query arguments, labels, metadata.
- Rule criteria: conditions inside a group must all match (and), groups are alternatives (or).
- A bulk form where each row has the same two to four fields and a row-level error can occur.
- An ordered list of rows where the order matters (criteria evaluated top to bottom, header precedence): turn on `reorderable`.

## Do

- Keep two to four columns; more columns belong in a drawer per row.
- Pass `errors` only after the first Save (rule of the form-validation block), then keep them live while the user fixes the rows.
- Use `minItems: 1` when the form needs at least one row, so the last row keeps its fields and loses its Remove.
- Set `limit` when the backend has one; the component says how many rows are left and disables Add at the limit.
- Replace a cell's control through `cell-<key>` (a `Select` for an operator, a `Switch` for secret) instead of drawing rows by hand; use `row` only when the row needs a layout of its own.
- Type the rows with your own interface (`ref<Header[]>`): `value` in `cell-<key>` and `item` in every slot then carry the field types, so a `Select` or `Switch` binds `value` without `as string` / `as boolean`.
- Name the editor (`ariaLabel`) after what the rows are: "Environment variables", "Request headers".
- Turn on `reorderable` only when the order changes behavior; an unordered list (environment variables) stays without grips.

## Don’t

- Key and value tags with limits, reserved prefixes and removal of saved tags: use `tag-editor`, which is built on this component.
- A fixed set of named settings on one resource: use `field` controls in a form.
- Many records the user browses, filters and acts on: use `data-table` with row actions.
- Many cells of many records edited in place, spreadsheet-style: use `data-grid`.
- An ordered list of actions whose argument fields change per type: compose it by hand as in the behaviors of the `edit/edit-rule-builder` block.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [tag-editor](tag-editor.md): key and value tags with limits and validation, on top of AttributeEditor.
- [field](field.md): every cell is a `Field` with its label, control and error.
- [input](input.md): the default control of a cell; any control can replace it through `cell-<key>`.
- [button](button.md), `icon-button`: Add and Remove.
- [input-group](input-group.md): the joined control strip each row takes its look from (shared hairlines, outer corners only).
- `edit/edit-rule-builder` (block): its criteria are this component in grouped mode (AND rows inside a group, OR between groups), with a `Combobox` variable cell.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `definition` | `AttributeEditorColumn[]` | `[]` | false | Columns of every row: key of the item field, label, placeholder, required. |
| `errors` | `AttributeEditorErrors` | `[]` | false | Error per cell, aligned with the rows (nested per group in grouped mode). Empty shows none. |
| `addButtonLabel` | `string` | `''` | false | Label of the Add button. Empty uses the locale catalog. |
| `removeButtonLabel` | `string` | `''` | false | Accessible name of the Remove button, followed by the row number. Empty uses the locale catalog. |
| `addGroupLabel` | `string` | `''` | false | Label of the Add group button in grouped mode. Empty uses the locale catalog. |
| `emptyTitle` | `string` | `''` | false | Text shown when there are no rows. Empty uses the locale catalog. |
| `limit` | `number` | `undefined` | false | Most rows allowed (per group in grouped mode); Add is disabled at the limit and the rows left are announced. |
| `groupLimit` | `number` | `undefined` | false | Most groups allowed in grouped mode. |
| `minItems` | `number` | `0` | false | Fewest rows kept; rows at the minimum lose their Remove button. |
| `newItem` | `() => TItem` | `undefined` | false | Builds a new row. Unset creates an item with an empty string per column key. |
| `itemRemovable` | `(item: TItem) => boolean` | `undefined` | false | Hides Remove on the rows it returns false for. Unset makes every row removable. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | false | Size of the default controls and the Remove button, on the 28 / 32 / 40 rhythm. |
| `disabled` | `boolean` | `false` | false | Disables every control, Add and Remove. |
| `addDisabled` | `boolean` | `false` | false | Disables Add only, for example until the last row is filled in. |
| `reorderable` | `boolean` | `false` | false | Shows a grip and Move up / Move down on every row (and every group in grouped mode) when there is more than one; rows move by dragging the grip, with the buttons, with Arrow Up / Arrow Down on the grip or Alt+Arrow Up / Alt+Arrow Down anywhere in the row. The new order goes out through v-model. |
| `joinKey` | `string` | `''` | false | Grouped mode: the row field that holds how the row joins the one before (`'and'` or `'or'`, the Rules Engine `conditional`). Set, every row after the first shows its own join as a button that switches it, the first row of each group keeps `null`, and each group's Add becomes an And and an Or button. Empty joins every row by and. |
| `ariaLabel` | `string` | `''` | false | Accessible name of the list of rows. |
| `items` | `TItem[]` | `() => []` | false | Two-way value (`v-model:items`). |
| `groups` | `TItem[][] \| undefined` | `undefined` | false | Two-way value (`v-model:groups`). |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `add` | `(event: MouseEvent, detail: { index: number; groupIndex?: number })` | After a row is added; `groupIndex` only in grouped mode. |
| `remove` | `(event: MouseEvent \| KeyboardEvent, detail: { index: number; item: TItem; groupIndex?: number })` | After a row is removed. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `row` | { item, index, groupIndex, errors, update, remove, removable, removeLabel, move } | Replaces the whole row; the column header and the reorder controls are not drawn. `remove` takes the activating event (`@click="remove"`); `move(event, offset)` moves the row when `reorderable` is on. |
| `row-actions` | { item, index, groupIndex, remove, removable, removeLabel } | Replaces the Remove button at the end of a default row (for example Remove / Undo that marks a row instead of deleting it). `remove` takes the activating event. |
| `empty` | — | Replaces the empty text. |
| `actions` | — | Extra buttons after Add (for example Upload or Paste .env). |
| `info` | — | Extra help text under the buttons, after the limit text. |
| `limit` | { count, limit, left } | Replaces the limit text in list mode (for example "You can add 3 more tags."). |

## v-model

| Model            | Type                     | Default     | Emits           | Notes                                                                                                                                                                         |
| ---------------- | ------------------------ | ----------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model:items`  | `TItem[]`                | `[]`        | `update:items`  | Rows in list mode, via `defineModel('items')`. A row added, removed, edited or moved goes out as the new array; unbound, the editor keeps its own rows.                       |
| `v-model:groups` | `TItem[][] \| undefined` | `undefined` | `update:groups` | Rows in grouped mode, via `defineModel('groups')`: every inner array is a group whose rows are joined by AND (or by each row's own join with `joinKey`), and the groups are joined by OR. Setting it (even to `[]`) switches the editor to grouped mode. |

## States

- Visual states: `default`, `empty`, `at limit` (Add disabled), `invalid` (per cell), `disabled` (every control disabled, Add included, and no limit line, since no row can be added)
- `data-size` mirrors `size`; `data-disabled` mirrors `disabled`; `data-mode` is `list` or `grouped`; `data-fit` is the container width (`md`, `xl` or `3xl`) from which the row layout applies (see Responsive)
- `disabled` drops the limit line (part `attribute-editor__limit` in list mode, the line beside each group's Add in grouped mode) and, with it, the `aria-describedby` of Add that points at it.
- Each row carries `data-row` with its index (and `data-group` in grouped mode)
- The cells of a row are joined into one control strip: each cell frame carries `data-join-start` when a cell sits before it and `data-join-end` when one follows it, so the strip shares one hairline between cells and rounds only its outer corners; hovering the strip darkens the whole frame, a focused cell shows an inset ring, an invalid cell an inset `var(--danger-border)` ring
- In grouped mode the first default row of the first group shows `if` at its inline start (a `row` slot draws its own first row), every row after the first of its group a connector with its join (`and` without `joinKey`), and every group after the first an `or` connector beside it; a row's grid carries `data-lead` when it shows a connector or a grip
- With `joinKey` the row connectors are buttons (the word and a `az-refresh` glyph, `data-join` with the word) that switch that row's join between `and` and `or`; a missing join reads `and`. Moving, dragging or removing rows sets the join of each group's first row back to `null`. The group connector stays `or`. With `disabled` every connector is text
- With `reorderable`: the row or group being dragged carries `data-dragging` (dimmed, dashed `var(--accent)` outline) and the one under the pointer carries `data-drop` (`before` or `after`, a 2 px `var(--accent)` line on that edge); Move up is disabled on the first row of a group and Move down on the last; every reorder control is disabled with `disabled`

## Accessibility

- Visible focus: a focused cell shows a 2 px inset `var(--ring-color)` ring on its frame (the control inside draws none, as in `InputGroup`); every button keeps its own ring.
- Keyboard map: Tab moves through the cells of a row, its reorder controls, its Remove, then the next row; Add moves focus to the first control of the new row; Remove moves focus to the same position in the next row, else the previous row, else Add. Enter or Space on a join button switches that row's join and keeps focus on it; the And and Or buttons of a group add a row with that join and move focus to it. With `reorderable`: Arrow Up / Arrow Down on a grip, or Alt+Arrow Up / Alt+Arrow Down on any control of a row, move the row one position inside its group (on a group's grip, the group); focus follows the moved row (the same control, or its grip when that control is now disabled). Drag and drop is a pointer shortcut only; every move is reachable by keyboard and by the buttons.
- ARIA: the rows are a `list` named by `ariaLabel`; each cell is a `Field` whose label is programmatically tied to its control (visually hidden on wide containers, where one header row shows the labels, with the same `*` after a required column's label as the stacked label, and is `aria-hidden`); an error is a `FieldError` referenced by `aria-describedby` and sets `aria-invalid`; each Remove is named by the row's first-column value, "Remove item API_BASE_URL" (or `removeButtonLabel` and the value), and by its position, "Remove item n", only while that value is empty; each grip is a button named "Reorder item n" ("Reorder group n") and described by the hint "Drag, or press Arrow Up or Arrow Down to move."; Move up / Move down are named "Move item n up" / "Move item n down" ("Move group n up" / "down"); groups are `group`s named "Group n"; a join button is named "and, change combinator" ("or, change combinator") with the same text in its tooltip, and the text connectors and `if` are `aria-hidden`; with `joinKey` each group's And and Or buttons are named "Add condition joined by and" (the Add label and the join); the page's one polite live region (`useAnnouncer`, `CODE_QUALITY.md` 3.8) announces "Item n added", "Item n removed", "Item n moved to position m." ("Group n moved to position m.") and, after a switch, "Item n now joined by or."
- Contrast ≥4.5:1 from the semantic text tokens, including the disabled state.
- Touch target: Remove follows `size` (40 px at `large`); the stacked layout keeps it at the row's end.

## Right-to-left

- Layout: logical utilities only; the Remove column sits at the inline end.
- Icons: the trash, plus, grip, chevron and refresh glyphs are not mirrored (up and down do not flip).
- Keyboard: only Arrow Up / Arrow Down move rows (vertical, the same in both directions); no left or right handling.
- User data: values stay in their controls, which set no direction of their own.

## Internationalization

| Key                             | English source                                 | Override prop       |
| ------------------------------- | ---------------------------------------------- | ------------------- |
| `attributeEditor.add`           | Add new item                                   | `addButtonLabel`    |
| `attributeEditor.remove`        | Remove item                                    | `removeButtonLabel` |
| `attributeEditor.rowAction`     | {label} {index}                                | —                   |
| `attributeEditor.addGroup`      | Add OR group                                   | `addGroupLabel`     |
| `attributeEditor.addAnd` / `addOr` | And / Or                                   | —                   |
| `attributeEditor.addJoined`     | {label} joined by {word}                       | `addButtonLabel`    |
| `attributeEditor.emptyTitle`    | No items yet.                                  | `emptyTitle`        |
| `attributeEditor.remaining`     | You can add {count} more.                      | `#limit` slot       |
| `attributeEditor.limitReached`  | You have reached the limit of {limit}.         | `#limit` slot       |
| `attributeEditor.added`         | Item {index} added.                            | —                   |
| `attributeEditor.removed`       | Item {index} removed.                          | —                   |
| `attributeEditor.group`         | Group {index}                                  | —                   |
| `attributeEditor.and` / `or`    | and / or                                       | —                   |
| `attributeEditor.if`            | if                                             | —                   |
| `attributeEditor.changeCombinator` | {word}, change combinator                   | —                   |
| `attributeEditor.joinChanged`   | Item {index} now joined by {word}.             | —                   |
| `attributeEditor.reorder`       | Reorder item {index}                           | —                   |
| `attributeEditor.reorderHint`   | Drag, or press Arrow Up or Arrow Down to move. | —                   |
| `attributeEditor.moveUp`        | Move item {index} up                           | —                   |
| `attributeEditor.moveDown`      | Move item {index} down                         | —                   |
| `attributeEditor.moved`         | Item {from} moved to position {to}.            | —                   |
| `attributeEditor.reorderGroup`  | Reorder group {index}                          | —                   |
| `attributeEditor.moveGroupUp`   | Move group {index} up                          | —                   |
| `attributeEditor.moveGroupDown` | Move group {index} down                        | —                   |
| `attributeEditor.groupMoved`    | Group {from} moved to position {to}.           | —                   |

- Formatting: the rows left go through the plural rules of the active locale.

## Responsive

- Container queries: `@container/attribute-editor` on the root. The cells sit in one joined strip under a shared header once the box can give every column at least 128 px beside the row actions; below that every cell stacks with its own visible label and its own full frame, the connector, grip and row actions share one line above the cells, and rows are divided by a line. In grouped mode the `or` connector sits in a 48 px gutter beside each group from `@md`, and above it below `@md`. The root states which width that is in `data-fit`: `md` (472 px) for a row up to 472 px wide, `xl` (644 px) up to 644 px, `3xl` (876 px) beyond, where a row is 140 px per column (168 px at `size="large"`, whose controls and a Combobox's toggle need the room, decision R1-N3-4) plus the row actions (Remove, and the grip and Move up / Move down when `reorderable`) at the control size. Two columns with Remove switch at `@md`; four columns with the reorder controls stack until `@3xl`, so a select in a cell is never squeezed to a few characters.
- Narrow (≤ 640 px or a narrow container): stacked cells, Remove at the end of the row.
- Touch: buttons follow `size`; nothing depends on hover (the Remove and Move tooltips repeat their accessible names). Dragging needs a pointer; on touch the Move up / Move down buttons reorder.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use for a list of key and value pairs a person edits in a form, such as environment variables. Save shows the per-cell errors (live after the first Save), the list has a limit of ten rows and keeps at least one row: Add focuses the new row's key, Remove moves focus to the next row and each change is announced.

File: `examples/attribute-editor/default.vue`

### Sizes

#### Sizes

The whole scale side by side: `size` sets the default controls and the Remove button on the 28 / 32 / 40 rhythm, `small`, `medium` (the default) and `large`. Match it to the fields around the editor.

File: `examples/attribute-editor/sizes.vue`

### States

#### Empty

Use when the list may start with no rows: the editor shows its `empty` text and the Add button.

File: `examples/attribute-editor/empty.vue`

#### Disabled

Use when the rows are shown but cannot change, such as variables the platform manages: `disabled` turns off every cell, reorder and remove control, and Add.

File: `examples/attribute-editor/disabled.vue`

### Content

#### Custom cells

Use when a row needs its own layout, such as environment variables: the `row` slot draws a Key and a Value `InputGroup` with the label as an addon, Remove on the Key row, a Secret `Checkbox` and a show-value button on the Value row, as the edit-variables block draws them, and Add variable stays disabled until the last pair is filled.

File: `examples/attribute-editor/custom-cells.vue`

### Layout

#### Groups

Use for conditions joined by and and or, such as a rule's criteria in the Azion Rules Engine: one control strip per condition (variable, operator, argument) with a `Select` through `cell-<key>`. With `join-key`, every condition after the first joins the one before by its own and or or, switched with its connector, and each group's And and Or buttons add a condition with that join; groups are joined by or. Removing the last condition removes the group.

File: `examples/attribute-editor/groups.vue`

### Behavior

#### Reorderable

Use when the order of the rows matters, such as request headers set top to bottom: drag a row by its grip, use Move up and Move down, or press Alt+Arrow Up and Alt+Arrow Down inside a row. Each move is announced and focus stays on the moved row.

File: `examples/attribute-editor/reorderable.vue`

### Compositions

#### Variables drawer

Use when variables are created in bulk: Edit variables opens a large Drawer with the environment variables of acme-store in the Variables layout, a Key and a Value per row, Secret and show value on the Value row, Cancel and Save in the footer. Save shows each cell's error and moves focus to the first invalid cell; closing with unsaved edits asks first.

File: `examples/attribute-editor/variables-drawer.vue`

#### Rules drawer

Use when a rule is edited over its rules list: Edit rule opens a large Drawer with the rule's name and its criteria in grouped mode, conditions joined by and or or inside a group, groups joined by or. Save flags the empty name and every empty argument and moves focus to the first one; closing with unsaved edits asks first.

File: `examples/attribute-editor/rules-drawer.vue`

#### Tags

Use `TagEditor` for tags on a resource: it is the AttributeEditor with the tag rules built in, key and value suggestions, a tag limit, key checks and removal with Undo. Reach for it instead of rebuilding those rules on AttributeEditor.

File: `examples/attribute-editor/tags.vue`
