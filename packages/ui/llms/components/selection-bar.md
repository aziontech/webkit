---
title: "Selection Bar"
description: "The bar that holds the bulk actions of a multiple selection in a list, a table or a file browser."
import: "@aziontech/ui/selection-bar"
structure: monolithic
stability: preview
url: https://design.azion.run/components/selection-bar
md_url: https://design.azion.run/components/selection-bar.md
json_url: https://design.azion.run/components/selection-bar.json
---

# Selection Bar

> The bar that holds the bulk actions of a multiple selection in a list, a table or a file browser. It docks to the bottom of the scroll region the list sits in, as an inverted panel with a large shadow centred over the content, so the count, Clear selection and the actions stay in reach while the reader scrolls and picks rows. It shows only while something is selected: the page renders it with `v-if` on the count. It is not a `save-bar` variant: it counts items, owns Clear selection, speaks the count and sits on the inverted surface, where the save bar holds the status of a form.

- Import: `import SelectionBar from '@aziontech/ui/selection-bar'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Stability: preview. The API may still change in a minor release, named in the changelog, until it is marked GA.
- API as JSON: [selection-bar.json](selection-bar.json)

## Usage

```vue
<script setup>
  import { ref } from 'vue'
  import Button from '@aziontech/ui/button'
  import SelectionBar from '@aziontech/ui/selection-bar'

  const selectedKeys = ref(['invoice-2041', 'invoice-2042', 'invoice-2043'])
</script>

<template>
  <SelectionBar
    v-if="selectedKeys.length"
    :count="selectedKeys.length"
    @clear="selectedKeys = []"
  >
    <template #actions>
      <Button
        label="Move"
        icon="az az-arrow-right-left"
        variant="outline"
        size="small"
      />
      <Button
        label="Delete"
        icon="az az-trash"
        variant="outline"
        size="small"
      />
    </template>
  </SelectionBar>
</template>
```

## When to use

- A table, card list or file browser with row checkboxes: render the bar while one or more items are selected, with the actions that apply to all of them (Move, Delete, Assign, Change status).
- A list whose header checkbox selects the page: put `Select all N items` (bound to `selectAllMatching`) in the `start` slot.

## When not to use

- A single selection (a radio list, a picked row that opens a detail): the action belongs to the row or the detail.
- Unsaved changes of a form: use `save-bar`.
- Actions that do not depend on a selection (Create, Export all, Refresh): keep them in the page header or the table toolbar.

## Do

- Render the bar with `v-if="selectedKeys.length"` as the last child of the page column (or of the pane the list scrolls in), so it docks to the bottom of that region and never covers the last row once scrolled to the end.
- Label every action with the count or the object it acts on (`Move`, `Delete 3 rows`, `Assign (3)`), and disable an action that does not apply to the selection with `disabledReason`.
- Actions in the bar are `size="small"` buttons; destructive ones open a `ConfirmDialog` that repeats the count.
- Do not draw a selection bar by hand in the table toolbar (a raised row with `N selected` and Clear selection): that is this component.
- After a bulk action, clear the selection and confirm in a toast.
- When Clear selection is pressed or a bulk action finishes, the bar unmounts with focus inside it: the page moves focus back to the list (the table's header checkbox) after the next render, so focus never drops to the page body.

## Related

- [data-table](data-table.md) and `table`: the row checkboxes and `selectedKeys` the bar counts.
- [save-bar](save-bar.md): the other bar docked at the bottom of a page, for a form.
- [button](button.md), `dropdown-menu` and `confirm-dialog`: the bulk actions in the `actions` slot.
- [toast](toast.md): the confirmation after a bulk action; it stacks above the bar.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `count` | `number` |  | **Required.** How many items are selected; the bar shows it and speaks it when it changes. |
| `ariaLabel` | `string` | `''` | Accessible name of the bar. Empty uses the locale catalog (Selection actions). |

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `clear` | `(event: MouseEvent)` | Clear selection was pressed; the page empties its selection, which unmounts the bar, and moves focus back to the list (the table's header checkbox) after the next render. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `start` | — | Controls after the count and before Clear selection, such as Select all N items. |
| `actions` | — | The bulk actions at the inline end of the bar, as `size="small"` buttons and menus. |

## States

- `loading`: not owned; a running bulk action shows `loading` on its own action button.
- `disabled`: not owned; an action that does not apply to the selection is disabled with `disabledReason` on its button.
- `empty`: a count of zero is not a state of the bar: the page unmounts it with `v-if`. If it is rendered with `count` at zero anyway, it shows `0 selected` and Clear selection, and speaks nothing new.
- `error`, `readonly`, `invalid`, `open` / `closed`: not applicable.
- Placement: the root is a full-width `sticky` strip at the bottom of its scroll region (`bottom-0`, `margin-top: auto`, so in a column that fills the region it sits at the bottom even when the list is short). It lets clicks through around the panel. The panel is centred, as wide as its content and never wider than the region; it floats over the rows while the list scrolls and takes its own space at the end of the list, so the last row is never covered.
- Responsive: the root is the `@container/selection-bar`. From `@md` the panel is one row: count, the `start` slot, Clear selection, then the actions at the inline end. Below `@md` the panel takes the full width of the region and the actions wrap onto a second row at the inline end. The panel keeps `env(safe-area-inset-bottom)` clear on phones.

## Accessibility

- Focus after unmount: the bar never moves focus itself; Clear selection and a finished bulk action unmount it, and the page returns focus to the list (the header checkbox), so focus is never lost to the body (WCAG 2.4.3).
- Keyboard map: `Tab` reaches the `start` slot, Clear selection, then the actions, in reading order. The bar adds no keys of its own and moves no focus when it appears.
- Focus in sight: while the bar floats, its scroll region pads its scroll by the height of the bar, so a control reached by keyboard never ends up under it (WCAG 2.4.11).
- ARIA: the panel is a `role="group"` named by `ariaLabel` (Selection actions by default). The count is spoken through the page's one polite live region (the shared `useAnnouncer`) when the bar mounts and whenever `count` changes (WCAG 4.1.3 Status Messages); the bar renders no `aria-live` node of its own.
- Touch: Clear selection and the actions are `Button` at `small`, whose hit area reaches 44 px on a coarse pointer.

## Right-to-left

- Icons: none of its own; the action icons follow their own mirroring.

## Responsive

- Container queries: the root is `@container/selection-bar`; one row from `@md`, the panel full width with wrapped actions below it.
- Narrow (≤ 640 px or a narrow container): the panel spans the region, the count and Clear selection on the first row, the actions on the next at the inline end; `env(safe-area-inset-bottom)` stays clear.
- Touch: targets reach 44 px on `pointer: coarse` through the buttons' hit area; no hover-only affordance. When the bar wraps, its rows sit `--spacing-md` apart on a coarse pointer so the hit areas do not overlap.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; the actions wrap.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `selectionBar.selected` | `{count} selected` (one and other) | — |
| `selectionBar.clear` | `Clear selection` | — |
| `selectionBar.label` | `Selection actions` | `ariaLabel` |

- Formatting: the count goes through `Intl.PluralRules` (`selectForm`) and `Intl.NumberFormat` with the locale from `ConfigProvider`.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it when a person picks rows in a table and needs actions for the picked set. Here three files are picked: the bar docks at the bottom of the column on the inverted surface with a large shadow, with the count, Clear selection, and Move and Delete at the end.

File: `examples/selection-bar/default.vue`

### With select all

Use the `start` slot to offer the whole result set once the whole page is picked: here it offers Select all 128 tickets. The actions count the selection, and Clear selection resets both.

File: `examples/selection-bar/with-select-all.vue`
