---
title: "Collection Preferences"
description: "The preferences panel of a collection, after Cloudscape's collection preferences: a cog button opens a dialog (or a drawer) with the page size, the columns (shown, hidden and ordered; a locked column always shows), wr…"
import: "@aziontech/ui/collection-preferences"
structure: monolithic
stability: ga
url: https://design.azion.run/components/collection-preferences
md_url: https://design.azion.run/components/collection-preferences.md
json_url: https://design.azion.run/components/collection-preferences.json
---

# Collection Preferences

> The preferences panel of a collection, after Cloudscape's collection preferences: a cog button opens a dialog (or a drawer) with the page size, the columns (shown, hidden and ordered; a locked column always shows), wrapped lines, striped rows and density. Changes are a draft until Confirm; Cancel, `Esc` and the close button discard them.

- Import: `import CollectionPreferences from '@aziontech/ui/collection-preferences'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [collection-preferences.json](collection-preferences.json)

It holds no saved state itself: `useCollection` saves the confirmed value in `localStorage` and `preferencesProps` binds the value, the columns and the page sizes in one `v-bind`. It is the one column chooser of a table. Placed in a DataTable's `toolbar` slot with no `columns`, it reads the table through context: the columns are the table's hideable leaf columns (a column with `hideable: false` is listed locked), the draft starts from the table's column visibility and order, and Confirm writes both back to the table (`update:columnVisibility`) besides emitting `confirm` and `update:preferences`. Bound to `useCollection`, `preferencesProps` supplies `columns` and the context is not read.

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

## When to use

- Use CollectionPreferences for every 'how this list looks' setting: page size, visible and ordered columns, density, wrap.
- A table or card collection whose people choose how many items a page shows and which fields they see.
- Any collection driven by `useCollection`, which saves the result per collection.

## When not to use

- Settings of the resource itself (not of how the list shows it): use a form page or `dialog`.

## Do

- Lock the column that names the item (`locked: true`): a row without its name is unreadable.
- Show only the sections the collection uses (`sections`): cards have no striped rows.
- Keep the trigger at the end of the controls row, after Refresh and Download.

## Related

- `use-collection`: saves the preferences; `preferencesProps` is the binding.
- [data-table](data-table.md): takes `density`, `wrapLines`, `striped`, the visible columns and their order; inside its toolbar this panel edits its columns with no wiring.
- [card-list](card-list.md): takes the page size and the visible fields.
- [property-filter](property-filter.md): sits beside it in the controls row.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `columns` | `CollectionPreferencesColumn[]` | `[]` | Columns to show, hide and order. Empty reads the enclosing DataTable's columns, or hides the columns section outside one. |
| `pageSizeOptions` | `number[]` | `[]` | Page sizes offered. Empty hides the page size section. |
| `sections` | `CollectionPreferencesSection[]` | `['page-size', 'columns', 'wrap-lines', 'striped', 'density']` | Sections the panel shows, in this order. |
| `container` | `'dialog' \| 'drawer'` | `'dialog'` | Opens in a centered dialog or a side drawer. |
| `title` | `string` | `''` | Panel title and trigger label. Empty uses the locale catalog. |
| `disabled` | `boolean` | `false` | Disables the trigger. |
| `defaultOpen` | `boolean` | `false` | Initial open state when uncontrolled (`v-model:open` unbound). |

Two-way values (`v-model:open`, `v-model:preferences`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `confirm` | `(event: MouseEvent, value: CollectionPreferencesValue)` | The values of the sections shown only, for a handler that is not a model. |
| `cancel` | `(event: MouseEvent)` | Cancel was activated; the draft is discarded. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `trigger` | { open: () => void } | Replaces the cog button; call `open` to open the panel. |

## v-model

- **`v-model:open`**: `boolean`, default `undefined`, via `defineModel('open')`. Whether the panel is open; the trigger, Confirm, Cancel, the close button and `Esc` update it. Unbound, the panel keeps it itself and starts at `defaultOpen`.
- **`v-model:preferences`**: `CollectionPreferencesValue`, default `{}`, via `defineModel('preferences')`. Confirm writes the sections shown over the current value and keeps every other key (`update:preferences`). Unbound, the panel keeps the confirmed values itself, so it reopens on them.

## States

- Visual states: `closed`, `open`; the trigger reflects `disabled`
- `data-state` on the root: `open` | `closed`
- Move up is disabled on the first column, move down on the last; a locked column's switch is disabled and on, and its label carries `data-locked` (muted, default cursor)

## Accessibility

- Keyboard map: `Enter`/`Space` on the trigger opens; `Tab` is trapped in the panel; `Esc` closes; focus returns to the trigger on close; after a move, focus stays on the moved column's button.
- ARIA: the trigger has `aria-haspopup="dialog"` and `aria-expanded`; the panel is a dialog named by its title; the page size and the columns are `fieldset`s with a `legend`; each move button is named `Move <column> up|down`; the density group is labelled by its heading.
- Columns reorder with buttons, never by drag only (WCAG 2.5.7).

## Right-to-left

- Icons: the up and down arrows are vertical and not mirrored; the cog is not mirrored.
- User data: column labels are plain text; none.

## Responsive

- Container queries: `@container/preferences` on the sections and `@container/preferences-actions` on the footer (`@md`: buttons side by side).
- Narrow (≤ 640 px or a narrow container): the dialog becomes a bottom sheet (from `dialog`), the footer buttons stack at full width.
- Touch: radios and column rows are 44 px high on `pointer: coarse`; nothing depends on hover.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; long column labels truncate.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `collectionPreferences.title` | Preferences | `title` |
| `collectionPreferences.confirm` / `cancel` | Confirm / Cancel | — |
| `collectionPreferences.pageSize` | Page size | — |
| `collectionPreferences.pageSizeOption` | {count} item / {count} items (plural) | — |
| `collectionPreferences.columns` | Columns | — |
| `collectionPreferences.columnsDescription` | Choose which columns show, and their order. | — |
| `collectionPreferences.alwaysShown` | Always shown | — |
| `collectionPreferences.moveUp` / `moveDown` | Move {column} up / Move {column} down | — |
| `collectionPreferences.wrapLines` (+ `Description`) | Wrap lines / Show the whole text of every cell. | — |
| `collectionPreferences.striped` (+ `Description`) | Striped rows / Shade every other row. | — |
| `collectionPreferences.density`, `comfortable`, `compact` | Density, Comfortable, Compact | — |

- Formatting: page sizes go through the plural rules and number format of the active locale.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Types

#### Default

The default `container="dialog"`, for a table toolbar where people set several preferences at once. The cog button opens a dialog with page size, the columns (show, hide and move up or down; a locked column always shows), wrap lines, striped rows and density. Nothing changes until Confirm; Cancel, Esc and the close button discard the draft.

File: `examples/collection-preferences/default.vue`

#### In adrawer

`container="drawer"` opens the panel from the side, for a page that keeps the table in view. `sections` keeps only the columns and the density, and the `trigger` slot replaces the cog with a labelled button.

File: `examples/collection-preferences/in-a-drawer.vue`

### States

#### Disabled

`disabled` while the table cannot take preferences yet, such as during its first load: the cog trigger is off and the panel does not open.

File: `examples/collection-preferences/disabled.vue`
