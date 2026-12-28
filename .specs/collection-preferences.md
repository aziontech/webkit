---
name: collection-preferences
category: data
structure: monolithic
status: implemented
spec_version: 9
template: 2
checksum: 7c199dcda43f6b2ecdae66cbf930003a4ec14caadb43ba5cd44842576703f351
created: 2026-11-11
last_updated: 2026-12-28
---

# CollectionPreferences — Component Spec

## Purpose

The preferences panel of a collection, after Cloudscape's collection preferences: a cog button opens a dialog (or a drawer) with the page size, the columns (shown, hidden and ordered; a locked column always shows), wrapped lines, striped rows and density. Changes are a draft until Confirm; Cancel, `Esc` and the close button discard them. It holds no saved state itself: `useCollection` saves the confirmed value in `localStorage` and `preferencesProps` binds the value, the columns and the page sizes in one `v-bind`.

It is the one column chooser of a table. Placed in a DataTable's `toolbar` slot with no `columns`, it reads the table through context: the columns are the table's hideable leaf columns (a column with `hideable: false` is listed locked), the draft starts from the table's column visibility and order, and Confirm writes both back to the table (`update:columnVisibility`) besides emitting `confirm` and `update:preferences`. Bound to `useCollection`, `preferencesProps` supplies `columns` and the context is not read.

## When to use

- Use CollectionPreferences for every 'how this list looks' setting: page size, visible and ordered columns, density, wrap.
- A table or card collection whose people choose how many items a page shows and which fields they see.
- Any collection driven by `useCollection`, which saves the result per collection.

## When NOT to use

- Settings of the resource itself (not of how the list shows it): use a form page or `dialog`.

## Related

- `use-collection`: saves the preferences; `preferencesProps` is the binding.
- `data-table`: takes `density`, `wrapLines`, `striped`, the visible columns and their order; inside its toolbar this panel edits its columns with no wiring.
- `card-list`: takes the page size and the visible fields.
- `property-filter`: sits beside it in the controls row.

## Best practices

- Lock the column that names the item (`locked: true`): a row without its name is unreadable.
- Show only the sections the collection uses (`sections`): cards have no striped rows.
- Keep the trigger at the end of the controls row, after Refresh and Download.

## Usage

```vue
<script setup>
  import CollectionPreferences from '@aziontech/ui/collection-preferences'
  import { ref } from 'vue'

  const columns = [
    { id: 'name', label: 'Name', locked: true },
    { id: 'status', label: 'Status' }
  ]
  const preferences = ref({ pageSize: 25 })
</script>

<template>
  <CollectionPreferences
    v-model:preferences="preferences"
    :columns="columns"
    :page-size-options="[10, 25, 50]"
  />
</template>
```

## Props

| Prop              | Type                             | Default                                                        | Required | JSDoc                                                                                                                     |
| ----------------- | -------------------------------- | -------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------- |
| `columns`         | `CollectionPreferencesColumn[]`  | `[]`                                                           | false    | Columns to show, hide and order. Empty reads the enclosing DataTable's columns, or hides the columns section outside one. |
| `pageSizeOptions` | `number[]`                       | `[]`                                                           | false    | Page sizes offered. Empty hides the page size section.                                                                    |
| `sections`        | `CollectionPreferencesSection[]` | `['page-size', 'columns', 'wrap-lines', 'striped', 'density']` | false    | Sections the panel shows, in this order.                                                                                  |
| `container`       | `'dialog' \| 'drawer'`           | `'dialog'`                                                     | false    | Opens in a centered dialog or a side drawer.                                                                              |
| `title`           | `string`                         | `''`                                                           | false    | Panel title and trigger label. Empty uses the locale catalog.                                                             |
| `disabled`        | `boolean`                        | `false`                                                        | false    | Disables the trigger.                                                                                                     |
| `defaultOpen`     | `boolean`                        | `false`                                                        | false    | Initial open state when uncontrolled (`v-model:open` unbound).                                                            |

Types: `CollectionPreferencesValue = { pageSize?: number; columns?: { id: string; visible: boolean }[]; wrapLines?: boolean; striped?: boolean; columnLines?: boolean; density?: 'comfortable' | 'compact'; columnWidths?: Record<string, number>; resizableColumns?: boolean; movableColumns?: boolean }` (`columnLines`, `resizableColumns` and `movableColumns` are column settings `useCollection` applies to the columns it hands the table (`divided`, `resizable`, `movable` on every column but the actions; defaults `false`, `true`, `false`); the panel has no section for them and Confirm keeps them; `columnWidths` holds the widths of the columns the person resized, written from the table's `column-resize`, never by the panel; `useCollection` drops a saved width narrower than the column's `minWidth` or that is not a positive number; Confirm keeps it); `CollectionPreferencesColumn = { id: string; label: string; locked?: boolean }`; `CollectionPreferencesSection = 'page-size' | 'columns' | 'wrap-lines' | 'striped' | 'density'`.

## v-model

- **`v-model:open`**: `boolean`, default `undefined`, via `defineModel('open')`. Whether the panel is open; the trigger, Confirm, Cancel, the close button and `Esc` update it. Unbound, the panel keeps it itself and starts at `defaultOpen`.
- **`v-model:preferences`**: `CollectionPreferencesValue`, default `{}`, via `defineModel('preferences')`. Confirm writes the sections shown over the current value and keeps every other key (`update:preferences`). Unbound, the panel keeps the confirmed values itself, so it reopens on them.

## Events

| Event     | Payload                                                  | Notes                                                                     |
| --------- | -------------------------------------------------------- | ------------------------------------------------------------------------- |
| `confirm` | `(event: MouseEvent, value: CollectionPreferencesValue)` | The values of the sections shown only, for a handler that is not a model. |
| `cancel`  | `(event: MouseEvent)`                                    | Cancel was activated; the draft is discarded.                             |

## Slots

| Slot      | Scope                  | Notes                                                   |
| --------- | ---------------------- | ------------------------------------------------------- |
| `trigger` | `{ open: () => void }` | Replaces the cog button; call `open` to open the panel. |

## States

- Visual states: `closed`, `open`; the trigger reflects `disabled`
- `data-state` on the root: `open` | `closed`
- Move up is disabled on the first column, move down on the last; a locked column's switch is disabled and on, and its label carries `data-locked` (muted, default cursor)

## Motion & Animations

_none_: the open and close motion is owned by `dialog` and `drawer`.

## Tokens

| Region        | Token (TOKENS.md)       |
| ------------- | ----------------------- |
| section gap   | `var(--spacing-lg)`     |
| row gap       | `var(--spacing-xs)`     |
| column border | `var(--border-default)` |
| muted text    | `var(--text-muted)`     |
| shape         | `var(--shape-control)`  |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| —              | —                   | —         |

## Accessibility (WCAG 2.2 AA)

- Visible focus: owned by the buttons, switches, radios and the toggle group.
- Keyboard map: `Enter`/`Space` on the trigger opens; `Tab` is trapped in the panel; `Esc` closes; focus returns to the trigger on close; after a move, focus stays on the moved column's button.
- ARIA: the trigger has `aria-haspopup="dialog"` and `aria-expanded`; the panel is a dialog named by its title; the page size and the columns are `fieldset`s with a `legend`; each move button is named `Move <column> up|down`; the density group is labelled by its heading.
- Columns reorder with buttons, never by drag only (WCAG 2.5.7).
- Contrast ≥4.5:1 from the semantic text tokens.

## Internationalization

| Key                                                       | English source                                  | Override prop |
| --------------------------------------------------------- | ----------------------------------------------- | ------------- |
| `collectionPreferences.title`                             | Preferences                                     | `title`       |
| `collectionPreferences.confirm` / `cancel`                | Confirm / Cancel                                | —             |
| `collectionPreferences.pageSize`                          | Page size                                       | —             |
| `collectionPreferences.pageSizeOption`                    | {count} item / {count} items (plural)           | —             |
| `collectionPreferences.columns`                           | Columns                                         | —             |
| `collectionPreferences.columnsDescription`                | Choose which columns show, and their order.     | —             |
| `collectionPreferences.alwaysShown`                       | Always shown                                    | —             |
| `collectionPreferences.moveUp` / `moveDown`               | Move {column} up / Move {column} down           | —             |
| `collectionPreferences.wrapLines` (+ `Description`)       | Wrap lines / Show the whole text of every cell. | —             |
| `collectionPreferences.striped` (+ `Description`)         | Striped rows / Shade every other row.           | —             |
| `collectionPreferences.density`, `comfortable`, `compact` | Density, Comfortable, Compact                   | —             |

- Formatting: page sizes go through the plural rules and number format of the active locale.

## Right-to-left

- Layout: logical utilities only (`ms-auto`, `text-start`); the drawer opens from its own side logic.
- Icons: the up and down arrows are vertical and not mirrored; the cog is not mirrored.
- Keyboard: no arrow-key navigation of its own.
- User data: column labels are plain text; none.

## Responsive

- Container queries: `@container/preferences` on the sections and `@container/preferences-actions` on the footer (`@md`: buttons side by side).
- Narrow (≤ 640 px or a narrow container): the dialog becomes a bottom sheet (from `dialog`), the footer buttons stack at full width.
- Touch: radios and column rows are 44 px high on `pointer: coarse`; nothing depends on hover.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; long column labels truncate.

## Performance

- Bundle budget: the `collection-preferences` entry in `.size-limit.json` (it carries `dialog` and `drawer`).
- Runtime budget: none: the panel renders only while open.
- Heavy parts: none.

## Examples

- Default: every section in a dialog.
- InADrawer: `container="drawer"`, two sections and the `trigger` slot; justified because the container and the slot change the anatomy.
- Disabled: the trigger with `disabled`; the panel does not open.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
