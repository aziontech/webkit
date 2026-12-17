---
name: attribute-editor
category: input
structure: monolithic
status: implemented
spec_version: 8
template: 2
checksum: 66c123c54f604170faa6aaf41954c1bb393f4837a3aa84265f6483c18b1a02d7
created: 2026-11-11
last_updated: 2026-12-17
---

# AttributeEditor — Component Spec

## Purpose

An editable list of rows with the same fields, after Cloudscape's attribute editor: key and value pairs (environment variables, headers, metadata) or any set of columns given by a `definition`. It owns the row anatomy every hand-built editor repeats: a label per cell, one control per cell, a per-cell error under the field, Add and Remove, an item limit, the empty text, focus after add and remove, and a polite announcement of each change. A grouped mode lays rows out as AND groups joined by OR, the shape of rule criteria. With `reorderable`, rows (and groups) carry a grip and Move up / Move down buttons, so the order itself is part of the value, as in rule criteria evaluated top to bottom. It edits an array and validates nothing itself: the consumer passes `errors`.

## When to use

- Use AttributeEditor for a short list of same-field rows the person adds and removes inside a form (environment variables, headers). For key/value tags on a resource use TagEditor; to edit many cells of many records in place, spreadsheet-style, use DataGrid; for read-and-act lists use Table.
- Users add, edit and remove a variable number of pairs or tuples: environment variables, request headers, query arguments, labels, metadata.
- Rule criteria: conditions inside a group must all match (and), groups are alternatives (or).
- A bulk form where each row has the same two to four fields and a row-level error can occur.
- An ordered list of rows where the order matters (criteria evaluated top to bottom, header precedence): turn on `reorderable`.

## When NOT to use

- Key and value tags with limits, reserved prefixes and removal of saved tags: use `tag-editor`, which is built on this component.
- A fixed set of named settings on one resource: use `field` controls in a form.
- Many records the user browses, filters and acts on: use `data-table` with row actions.
- Many cells of many records edited in place, spreadsheet-style: use `data-grid`.
- An ordered list of actions whose argument fields change per type: compose it by hand as in the behaviors of the `edit/edit-rule-builder` block.

## Related

- `tag-editor`: key and value tags with limits and validation, on top of AttributeEditor.
- `field`: every cell is a `Field` with its label, control and error.
- `input`: the default control of a cell; any control can replace it through `cell-<key>`.
- `button`, `icon-button`: Add and Remove.
- `separator`: the "or" between groups in grouped mode.
- `edit/edit-rule-builder` (block): its criteria are this component in grouped mode (AND rows inside a group, OR between groups), with a `Combobox` variable cell.

## Best practices

- Keep two to four columns; more columns belong in a drawer per row.
- Pass `errors` only after the first Save (rule of the form-validation block), then keep them live while the user fixes the rows.
- Use `minItems: 1` when the form needs at least one row, so the last row keeps its fields and loses its Remove.
- Set `limit` when the backend has one; the component says how many rows are left and disables Add at the limit.
- Replace a cell's control through `cell-<key>` (a `Select` for an operator, a `Switch` for secret) instead of drawing rows by hand; use `row` only when the row needs a layout of its own.
- Type the rows with your own interface (`ref<Header[]>`): `value` in `cell-<key>` and `item` in every slot then carry the field types, so a `Select` or `Switch` binds `value` without `as string` / `as boolean`.
- Name the editor (`ariaLabel`) after what the rows are: "Environment variables", "Request headers".
- Turn on `reorderable` only when the order changes behavior; an unordered list (environment variables) stays without grips.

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

## Props

| Prop                | Type                             | Default     | Required | JSDoc                                                                                                                                                                                                                                                                                                   |
| ------------------- | -------------------------------- | ----------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `definition`        | `AttributeEditorColumn[]`        | `[]`        | false    | Columns of every row: key of the item field, label, placeholder, required.                                                                                                                                                                                                                              |
| `errors`            | `AttributeEditorErrors`          | `[]`        | false    | Error per cell, aligned with the rows (nested per group in grouped mode). Empty shows none.                                                                                                                                                                                                             |
| `addButtonLabel`    | `string`                         | `''`        | false    | Label of the Add button. Empty uses the locale catalog.                                                                                                                                                                                                                                                 |
| `removeButtonLabel` | `string`                         | `''`        | false    | Accessible name of the Remove button, followed by the row number. Empty uses the locale catalog.                                                                                                                                                                                                        |
| `addGroupLabel`     | `string`                         | `''`        | false    | Label of the Add group button in grouped mode. Empty uses the locale catalog.                                                                                                                                                                                                                           |
| `emptyTitle`        | `string`                         | `''`        | false    | Text shown when there are no rows. Empty uses the locale catalog.                                                                                                                                                                                                                                       |
| `limit`             | `number`                         | `undefined` | false    | Most rows allowed (per group in grouped mode); Add is disabled at the limit and the rows left are announced.                                                                                                                                                                                            |
| `groupLimit`        | `number`                         | `undefined` | false    | Most groups allowed in grouped mode.                                                                                                                                                                                                                                                                    |
| `minItems`          | `number`                         | `0`         | false    | Fewest rows kept; rows at the minimum lose their Remove button.                                                                                                                                                                                                                                         |
| `newItem`           | `() => TItem`                    | `undefined` | false    | Builds a new row. Unset creates an item with an empty string per column key.                                                                                                                                                                                                                            |
| `itemRemovable`     | `(item: TItem) => boolean`       | `undefined` | false    | Hides Remove on the rows it returns false for. Unset makes every row removable.                                                                                                                                                                                                                         |
| `size`              | `'small' \| 'medium' \| 'large'` | `'medium'`  | false    | Size of the default controls and the Remove button, on the 28 / 32 / 40 rhythm.                                                                                                                                                                                                                         |
| `disabled`          | `boolean`                        | `false`     | false    | Disables every control, Add and Remove.                                                                                                                                                                                                                                                                 |
| `addDisabled`       | `boolean`                        | `false`     | false    | Disables Add only, for example until the last row is filled in.                                                                                                                                                                                                                                         |
| `reorderable`       | `boolean`                        | `false`     | false    | Shows a grip and Move up / Move down on every row (and every group in grouped mode) when there is more than one; rows move by dragging the grip, with the buttons, with Arrow Up / Arrow Down on the grip or Alt+Arrow Up / Alt+Arrow Down anywhere in the row. The new order goes out through v-model. |
| `ariaLabel`         | `string`                         | `''`        | false    | Accessible name of the list of rows.                                                                                                                                                                                                                                                                    |

The component is generic over the row: `TItem extends object`, inferred from `items`, `groups`, `newItem` or `itemRemovable` (default `AttributeEditorItem`), so every slot receives `item` typed as the consumer's own interface and a `cell-<key>` slot whose key is a field of the row receives `value` typed as that field; `update` accepts whatever the slotted control emits (`unknown`), so `@update:model-value="update"` works with any Azion UI control. `definition` keys stay `string`, so a column list written as a plain array type-checks.

Types (exported from `@aziontech/ui/attribute-editor`): `AttributeEditorItem = Record<string, unknown>`; `AttributeEditorColumn = { key: string; label: string; placeholder?: string; required?: boolean }`; `AttributeEditorRowErrors = Record<string, string | undefined>`; `AttributeEditorErrors = (AttributeEditorRowErrors | undefined)[] | (AttributeEditorRowErrors | undefined)[][]`; `AttributeEditorSize = 'small' | 'medium' | 'large'`; `AttributeEditorCellScope<TItem, TValue> = { item: TItem; index: number; groupIndex: number | undefined; value: TValue; update: (value: unknown) => void; invalid: boolean }`; `AttributeEditorCellSlots<TItem>` (one `cell-<key>` slot per field of `TItem`, plus `cell-<string>` with `unknown` for any other key); `AttributeEditorRowScope<TItem>` (its `update(key, value)` takes a field name of `TItem`; its `move(event, offset)` moves the row by `offset` positions inside its group when `reorderable` is on); `AttributeEditorRowActionsScope<TItem>`.

## v-model

| Model            | Type                     | Default     | Emits           | Notes                                                                                                                                                                         |
| ---------------- | ------------------------ | ----------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model:items`  | `TItem[]`                | `[]`        | `update:items`  | Rows in list mode, via `defineModel('items')`. A row added, removed, edited or moved goes out as the new array; unbound, the editor keeps its own rows.                       |
| `v-model:groups` | `TItem[][] \| undefined` | `undefined` | `update:groups` | Rows in grouped mode, via `defineModel('groups')`: every inner array is an AND group, groups are joined by OR. Setting it (even to `[]`) switches the editor to grouped mode. |

## Events

| Event    | Payload                                                                                             | Notes                                                    |
| -------- | --------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| `add`    | `(event: MouseEvent, detail: { index: number; groupIndex?: number })`                               | After a row is added; `groupIndex` only in grouped mode. |
| `remove` | `(event: MouseEvent \| KeyboardEvent, detail: { index: number; item: TItem; groupIndex?: number })` | After a row is removed.                                  |

## Slots

| Slot          | Scope                                                                               | Notes                                                                                                                                                                                                    |
| ------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `row`         | `{ item, index, groupIndex, errors, update, remove, removable, removeLabel, move }` | Replaces the whole row; the column header and the reorder controls are not drawn. `remove` takes the activating event (`@click="remove"`); `move(event, offset)` moves the row when `reorderable` is on. |
| `row-actions` | `{ item, index, groupIndex, remove, removable, removeLabel }`                       | Replaces the Remove button at the end of a default row (for example Remove / Undo that marks a row instead of deleting it). `remove` takes the activating event.                                         |
| `empty`       | —                                                                                   | Replaces the empty text.                                                                                                                                                                                 |
| `actions`     | —                                                                                   | Extra buttons after Add (for example Upload or Paste .env).                                                                                                                                              |
| `info`        | —                                                                                   | Extra help text under the buttons, after the limit text.                                                                                                                                                 |
| `limit`       | `{ count, limit, left }`                                                            | Replaces the limit text in list mode (for example "You can add 3 more tags.").                                                                                                                           |

Dynamic slot `cell-<key>` (scope `AttributeEditorCellScope<TItem, TItem[key]>`: `{ item, index, groupIndex, value, update, invalid }`, `value` typed from the row field): replaces the default `Input` of one column; the control sits inside the cell's `Field`.

## States

- Visual states: `default`, `empty`, `at limit` (Add disabled), `invalid` (per cell), `disabled` (every control disabled, Add included, and no limit line, since no row can be added)
- `data-size` mirrors `size`; `data-disabled` mirrors `disabled`; `data-mode` is `list` or `grouped`; `data-fit` is the container width (`md`, `xl` or `3xl`) from which the row layout applies (see Responsive)
- `disabled` drops the limit line (part `attribute-editor__limit` in list mode, the line beside each group's Add in grouped mode) and, with it, the `aria-describedby` of Add that points at it.
- Each row carries `data-row` with its index (and `data-group` in grouped mode)
- With `reorderable`: the row or group being dragged carries `data-dragging` (dimmed, dashed `var(--accent)` outline) and the one under the pointer carries `data-drop` (`before` or `after`, a 2 px `var(--accent)` line on that edge); Move up is disabled on the first row of a group and Move down on the last; every reorder control is disabled with `disabled`

## Motion & Animations

_none_

Rows appear and leave without animation; the controls keep their own transitions.

## Tokens

| Region                        | Token (TOKENS.md)                                                   |
| ----------------------------- | ------------------------------------------------------------------- |
| column header                 | `.text-label-sm`, `var(--text-default)`                             |
| empty text, joins             | `.text-body-sm`, `var(--text-muted)`                                |
| limit text                    | `.text-label-sm`, `var(--text-muted)` (the hint style)              |
| row separator when stacked    | `var(--border-muted)`                                               |
| drag outline, drop line       | `var(--accent)`                                                     |
| grip glyph                    | `var(--text-muted)`, hover `var(--text-default)`, `var(--bg-hover)` |
| group surface                 | `var(--bg-surface)`, `var(--border-muted)`, `var(--shape-card)`     |
| gaps                          | `var(--spacing-xs)`, `var(--spacing-sm)`, `var(--spacing-md)`       |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| —              | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: every control and button keeps its own ring.
- Keyboard map: Tab moves through the cells of a row, its reorder controls, its Remove, then the next row; Add moves focus to the first control of the new row; Remove moves focus to the same position in the next row, else the previous row, else Add. With `reorderable`: Arrow Up / Arrow Down on a grip, or Alt+Arrow Up / Alt+Arrow Down on any control of a row, move the row one position inside its group (on a group's grip, the group); focus follows the moved row (the same control, or its grip when that control is now disabled). Drag and drop is a pointer shortcut only; every move is reachable by keyboard and by the buttons.
- ARIA: the rows are a `list` named by `ariaLabel`; each cell is a `Field` whose label is programmatically tied to its control (visually hidden on wide containers, where one header row shows the labels, with the same `*` after a required column's label as the stacked label, and is `aria-hidden`); an error is a `FieldError` referenced by `aria-describedby` and sets `aria-invalid`; each Remove is named by the row's first-column value, "Remove item API_BASE_URL" (or `removeButtonLabel` and the value), and by its position, "Remove item n", only while that value is empty; each grip is a button named "Reorder item n" ("Reorder group n") and described by the hint "Drag, or press Arrow Up or Arrow Down to move."; Move up / Move down are named "Move item n up" / "Move item n down" ("Move group n up" / "down"); groups are `group`s named "Group n"; the page's one polite live region (`useAnnouncer`, `CODE_QUALITY.md` 3.8) announces "Item n added", "Item n removed" and "Item n moved to position m." ("Group n moved to position m.").
- Contrast ≥4.5:1 from the semantic text tokens, including the disabled state.
- Touch target: Remove follows `size` (40 px at `large`); the stacked layout keeps it at the row's end.

## Internationalization

| Key                             | English source                                 | Override prop       |
| ------------------------------- | ---------------------------------------------- | ------------------- |
| `attributeEditor.add`           | Add new item                                   | `addButtonLabel`    |
| `attributeEditor.remove`        | Remove item                                    | `removeButtonLabel` |
| `attributeEditor.rowAction`     | {label} {index}                                | —                   |
| `attributeEditor.addGroup`      | Add OR group                                   | `addGroupLabel`     |
| `attributeEditor.emptyTitle`    | No items yet.                                  | `emptyTitle`        |
| `attributeEditor.remaining`     | You can add {count} more.                      | `#limit` slot       |
| `attributeEditor.limitReached`  | You have reached the limit of {limit}.         | `#limit` slot       |
| `attributeEditor.added`         | Item {index} added.                            | —                   |
| `attributeEditor.removed`       | Item {index} removed.                          | —                   |
| `attributeEditor.group`         | Group {index}                                  | —                   |
| `attributeEditor.and` / `or`    | and / or                                       | —                   |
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

## Right-to-left

- Layout: logical utilities only; the Remove column sits at the inline end.
- Icons: the trash, plus, grip and chevron glyphs are not mirrored (up and down do not flip).
- Keyboard: only Arrow Up / Arrow Down move rows (vertical, the same in both directions); no left or right handling.
- User data: values stay in their controls, which set no direction of their own.

## Responsive

- Container queries: `@container/attribute-editor` on the root. The cells sit in one grid row under a shared header once the box can give every column at least 128 px beside the row actions; below that every cell stacks with its own visible label and rows are divided by a line. The root states which width that is in `data-fit`: `md` (472 px) for a row up to 472 px wide, `xl` (644 px) up to 644 px, `3xl` (876 px) beyond, where a row is 140 px per column (168 px at `size="large"`, whose controls and a Combobox's toggle need the room, decision R1-N3-4) plus the row actions (Remove, and the grip and Move up / Move down when `reorderable`) at the control size. Two columns with Remove switch at `@md`; four columns with the reorder controls stack until `@3xl`, so a select in a cell is never squeezed to a few characters.
- Narrow (≤ 640 px or a narrow container): stacked cells, Remove at the end of the row.
- Touch: buttons follow `size`; nothing depends on hover (the Remove and Move tooltips repeat their accessible names). Dragging needs a pointer; on touch the Move up / Move down buttons reorder.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Performance

- Bundle budget: see `.size-limit.json` entry `attribute-editor` (it carries `input`, `field`, `button`, `icon-button`, `tooltip` and `separator`).
- Runtime budget: 100 rows render and update under one frame per keystroke (one row re-renders per edit).
- Heavy parts: none. Reordering uses the native drag and drop events; no drag-drop runtime.

## Examples

- Default: key and value rows with an error and a limit.
- Sizes: `small`, `medium` and `large` editors side by side, the scale of the default controls.
- Empty: the `empty` state, with the empty text and Add.
- Disabled: the `disabled` state, every control off.
- CustomCells: a `Select` and a `Switch` in place of the default inputs through `cell-<key>`; justified because replacing a control is the main extension point.
- Groups: rule criteria as AND groups joined by OR; justified because the grouped mode is a distinct anatomy.
- Reorderable: request headers whose order matters, moved with the grip, the buttons or Alt+Arrow keys; justified because `reorderable` adds controls and keyboard behavior the other examples do not show.

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/semantic/animations.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const kindClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond Default + Types + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Types/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
