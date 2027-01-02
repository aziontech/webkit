---
name: selection-bar
category: data
structure: monolithic
status: implemented
checksum: d9b1e49ff5ed0f18f579b047fc433403f6a3e850fbe3732e58df57fea7d3454d
stability: preview
spec_version: 4
template: 2
created: 2026-12-09
last_updated: 2026-12-28
---

# SelectionBar — Component Spec

## Purpose

The bar that holds the bulk actions of a multiple selection in a list, a table or a file browser. It docks to the bottom of the scroll region the list sits in, as an inverted panel with a large shadow centred over the content, so the count, Clear selection and the actions stay in reach while the reader scrolls and picks rows. It shows only while something is selected: the page renders it with `v-if` on the count. It is not a `save-bar` variant: it counts items, owns Clear selection, speaks the count and sits on the inverted surface, where the save bar holds the status of a form.

## When to use

- A table, card list or file browser with row checkboxes: render the bar while one or more items are selected, with the actions that apply to all of them (Move, Delete, Assign, Change status).
- A list whose header checkbox selects the page: put `Select all N items` (bound to `selectAllMatching`) in the `start` slot.

## When NOT to use

- A single selection (a radio list, a picked row that opens a detail): the action belongs to the row or the detail.
- Unsaved changes of a form: use `save-bar`.
- Actions that do not depend on a selection (Create, Export all, Refresh): keep them in the page header or the table toolbar.

## Related

- `data-table` and `table`: the row checkboxes and `selectedKeys` the bar counts.
- `save-bar`: the other bar docked at the bottom of a page, for a form.
- `button`, `dropdown-menu` and `confirm-dialog`: the bulk actions in the `actions` slot.
- `toast`: the confirmation after a bulk action; it stacks above the bar.

## Best practices

- Render the bar with `v-if="selectedKeys.length"` as the last child of the page column (or of the pane the list scrolls in), so it docks to the bottom of that region and never covers the last row once scrolled to the end.
- Label every action with the count or the object it acts on (`Move`, `Delete 3 rows`, `Assign (3)`), and disable an action that does not apply to the selection with `disabledReason`.
- Actions in the bar are `size="small"` buttons; destructive ones open a `ConfirmDialog` that repeats the count.
- Do not draw a selection bar by hand in the table toolbar (a raised row with `N selected` and Clear selection): that is this component.
- After a bulk action, clear the selection and confirm in a toast.
- When Clear selection is pressed or a bulk action finishes, the bar unmounts with focus inside it: the page moves focus back to the list (the table's header checkbox) after the next render, so focus never drops to the page body.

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

## Props

| Prop        | Type     | Default | Required | JSDoc                                                                          |
| ----------- | -------- | ------- | -------- | ------------------------------------------------------------------------------ |
| `count`     | `number` | —       | true     | How many items are selected; the bar shows it and speaks it when it changes.   |
| `ariaLabel` | `string` | `''`    | false    | Accessible name of the bar. Empty uses the locale catalog (Selection actions). |

## Events

| Event   | Payload               | Notes                                                                                                                                                                      |
| ------- | --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `clear` | `(event: MouseEvent)` | Clear selection was pressed; the page empties its selection, which unmounts the bar, and moves focus back to the list (the table's header checkbox) after the next render. |

## Slots

| Slot      | Scope | Notes                                                                               |
| --------- | ----- | ----------------------------------------------------------------------------------- |
| `start`   | —     | Controls after the count and before Clear selection, such as Select all N items.    |
| `actions` | —     | The bulk actions at the inline end of the bar, as `size="small"` buttons and menus. |

## States

- Visual states: `default`.
- `loading`: not owned; a running bulk action shows `loading` on its own action button.
- `disabled`: not owned; an action that does not apply to the selection is disabled with `disabledReason` on its button.
- `empty`: a count of zero is not a state of the bar: the page unmounts it with `v-if`. If it is rendered with `count` at zero anyway, it shows `0 selected` and Clear selection, and speaks nothing new.
- `error`, `readonly`, `invalid`, `open` / `closed`: not applicable.
- Placement: the root is a full-width `sticky` strip at the bottom of its scroll region (`bottom-0`, `margin-top: auto`, so in a column that fills the region it sits at the bottom even when the list is short). It lets clicks through around the panel. The panel is centred, as wide as its content and never wider than the region; it floats over the rows while the list scrolls and takes its own space at the end of the list, so the last row is never covered.
- Surface: the panel is the inverted surface (`var(--bg-contrast)` with `var(--text-contrast)`), so it stands out from the canvas in both themes. Inside the panel the tokens the buttons read are mapped onto the inverted surface (the values are in Tokens), so `outline` and `ghost` buttons, their hover and pressed layers, the disabled state and the focus ring offset read on it without a class of their own.
- Bottom inset: while the panel touches the bottom edge of the viewport, the bar publishes its height as `--bottom-bar-height` on the document root (the shared `useBottomBarInset`), so a toast stacks above it. Docked inside a pane that ends above the viewport bottom (a split editor), it publishes nothing.
- Extension points: the consumer `class` merges onto the root (`inheritAttrs: false`, `v-bind="$attrs"`); every part carries a `data-slot` (`selection-bar`, `selection-bar-panel`, `selection-bar-count`, `selection-bar-clear`, `selection-bar-actions`); the props are exported as `SelectionBarProps`.
- Responsive: the root is the `@container/selection-bar`. From `@md` the panel is one row: count, the `start` slot, Clear selection, then the actions at the inline end. Below `@md` the panel takes the full width of the region and the actions wrap onto a second row at the inline end. The panel keeps `env(safe-area-inset-bottom)` clear on phones.

## Motion & Animations

| Trigger           | Animation / Transition  | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback      |
| ----------------- | ----------------------- | ------------------------------------------------------ | ---------------------------- |
| mount (selection) | `animate-content-enter` | semantic (240ms · productive entrance)                 | `motion-reduce:animate-none` |

## Tokens

| Region        | Token (TOKENS.md)                                                                                                        |
| ------------- | ------------------------------------------------------------------------------------------------------------------------ |
| panel surface | `var(--bg-contrast)` · `var(--shape-card)` · `var(--shadow-xl)`                                                          |
| panel text    | `var(--text-contrast)`                                                                                                   |
| inner remap   | `--text-default: var(--text-contrast)` · `--bg-surface` and `--bg-canvas: var(--bg-contrast)`                            |
| inner remap   | `--border-default: color-mix(in srgb, var(--text-contrast) 30%, var(--bg-contrast))` · `--border-muted`: the same at 18% |
| inner remap   | `--text-disabled: color-mix(in srgb, var(--text-contrast) 45%, var(--bg-contrast))` · `--bg-disabled`: the same at 12%   |
| inner remap   | `--bg-hover` and `--bg-mask: color-mix(in srgb, var(--text-contrast) 10%, transparent)` · `--bg-active`: the same at 6%  |
| count         | `.text-label-md`                                                                                                         |
| gaps          | `var(--spacing-2xs)` · `var(--spacing-xs)`                                                                               |
| padding       | `var(--spacing-xs)` · `var(--spacing-sm)` · `var(--spacing-md)`                                                          |

## Theme gaps

| Figma variable                                   | Temporary primitive                                                | Follow-up                                                                                 |
| ------------------------------------------------ | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| border on the inverted surface                   | `color-mix(in srgb, var(--text-contrast) 30%, var(--bg-contrast))` | `TODO: tokenize` as a `--border-contrast` pair and add it to `contrast-pairs.js` (border) |
| disabled text on the inverted surface            | `color-mix(in srgb, var(--text-contrast) 45%, var(--bg-contrast))` | `TODO: tokenize`; disabled text carries no contrast requirement (WCAG 1.4.3 exception)    |
| hover and pressed layers on the inverted surface | `color-mix(in srgb, var(--text-contrast) 10% / 6%, transparent)`   | `TODO: tokenize` with the border pair                                                     |

## Accessibility (WCAG 2.2 AA)

- Visible focus: owned by Clear selection and the action buttons; the focus ring offset takes the panel's surface.
- Focus after unmount: the bar never moves focus itself; Clear selection and a finished bulk action unmount it, and the page returns focus to the list (the header checkbox), so focus is never lost to the body (WCAG 2.4.3).
- Keyboard map: `Tab` reaches the `start` slot, Clear selection, then the actions, in reading order. The bar adds no keys of its own and moves no focus when it appears.
- Focus in sight: while the bar floats, its scroll region pads its scroll by the height of the bar, so a control reached by keyboard never ends up under it (WCAG 2.4.11).
- ARIA: the panel is a `role="group"` named by `ariaLabel` (Selection actions by default). The count is spoken through the page's one polite live region (the shared `useAnnouncer`) when the bar mounts and whenever `count` changes (WCAG 4.1.3 Status Messages); the bar renders no `aria-live` node of its own.
- Contrast: text on the panel is `var(--text-contrast)` on `var(--bg-contrast)`, a documented passing pair (`rules/azion-ui-tokens.md`, inverted surface; `contrast-pairs.js`). The remapped outline border and the disabled text are not documented pairs yet (see Theme gaps); the outline buttons' labels, not their borders, name them.
- Touch: Clear selection and the actions are `Button` at `small`, whose hit area reaches 44 px on a coarse pointer.

## Internationalization

| Key                     | English source                     | Override prop |
| ----------------------- | ---------------------------------- | ------------- |
| `selectionBar.selected` | `{count} selected` (one and other) | —             |
| `selectionBar.clear`    | `Clear selection`                  | —             |
| `selectionBar.label`    | `Selection actions`                | `ariaLabel`   |

- Formatting: the count goes through `Intl.PluralRules` (`selectForm`) and `Intl.NumberFormat` with the locale from `ConfigProvider`.

## Right-to-left

- Layout: logical utilities only (`ms-auto`, `ps-`, `pe-`); the count sits at the inline start and the actions at the inline end.
- Icons: none of its own; the action icons follow their own mirroring.
- Keyboard: none of its own.
- User data: none.

## Responsive

- Container queries: the root is `@container/selection-bar`; one row from `@md`, the panel full width with wrapped actions below it.
- Narrow (≤ 640 px or a narrow container): the panel spans the region, the count and Clear selection on the first row, the actions on the next at the inline end; `env(safe-area-inset-bottom)` stays clear.
- Touch: targets reach 44 px on `pointer: coarse` through the buttons' hit area; no hover-only affordance. When the bar wraps, its rows sit `--spacing-md` apart on a coarse pointer so the hit areas do not overlap.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; the actions wrap.

## Performance

- Bundle budget: the `selection-bar` entry in `.size-limit.json` (it carries `Button`, the translation runtime, `useAnnouncer` and `useBottomBarInset`).
- Runtime budget: one `ResizeObserver` through `useBottomBarInset` while mounted; one announcement per change of `count`.
- Heavy parts: none.

## Examples

- Default: the bar with Move and Delete for three selected files, file `default.vue`.
- With select all: Select all N items in the `start` slot, with Assign, Change status and Close actions; justified because the `start` slot changes the content of the bar's leading region, file `with-select-all.vue`.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
