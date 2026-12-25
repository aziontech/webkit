---
title: "Split Button"
description: "A primary command button visually joined to a chevron toggle that opens an overlay menu of related actions defined by an `items` array."
import: "@aziontech/ui/split-button"
structure: monolithic
stability: ga
url: https://design.azion.run/components/split-button
md_url: https://design.azion.run/components/split-button.md
json_url: https://design.azion.run/components/split-button.json
---

# Split Button

> A primary command button visually joined to a chevron toggle that opens an overlay menu of related actions defined by an `items` array. The primary button runs the default action; the joined toggle composes `dropdown-menu` to present the remaining actions. Opt into `updateLabelOnSelect` to have the primary segment mirror the last-chosen menu action (label + icon), turning the control into a "default is the last selection" pattern; the primary `click` then reports that mirrored action as its second argument, so a single handler can run whichever action is active. Use it when one action is the default and related actions belong in an attached menu; for a single action use `Button`, and for a standalone menu use `DropdownMenu`.

- Import: `import SplitButton from '@aziontech/ui/split-button'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [split-button.json](split-button.json)

## Usage

```vue
<script setup>
  import SplitButton from '@aziontech/ui/split-button'

  const items = [
    { label: 'Update', value: 'update', icon: 'az az-refresh' },
    { label: 'Delete', value: 'delete', icon: 'az az-trash', disabled: true }
  ]
</script>

<template>
  <SplitButton
    label="Save"
    icon="az az-check"
    :items="items"
    @click="onSave"
    @item-click="onAction"
  />
</template>
```

## When to use

- Use SplitButton when one default action has a few related alternatives; for a list of actions opened from a button use DropdownMenu, and for a toolbar of icon actions use ButtonGroup.
- One default action with a few related alternatives (Save and Save as draft, Deploy and Deploy to staging).
- A "repeat the last choice" control: set `updateLabelOnSelect` so the primary segment mirrors the last action picked.

## When not to use

- A single action: use `button`.
- A menu with no default action: use `dropdown-menu`.
- Picking one of a few visible, mutually exclusive options: use `toggle-group`.

## Do

- Give every `items` entry a stable `value`; without one the `label` identifies the action, so renaming it changes what handlers receive.
- Handle the default action in `@click` and the menu actions in `@item-click`; both receive `(event, item)`.
- With `updateLabelOnSelect`, read the second argument of `click` (the mirrored item, `null` until one is picked) to run whichever action is active.
- Set `loading` while the action runs: it disables both segments and keeps the menu closed.
- Disable a single action with `disabled: true` on its model entry instead of removing it, so the menu does not shift.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `model` is now `items`.
- `kind` is now `variant`; values: `outlined` → `outline`, `transparent` → `ghost`.
- `selected` is now `selectedKey`.

## Related

- [button](button.md): the primary segment; `variant` here is limited to `primary`, `secondary` and `outline`.
- [dropdown-menu](dropdown-menu.md): the overlay menu the toggle composes; use it alone when there is no default action.
- [icon-button](icon-button.md): the chevron toggle segment.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Visible label text on the primary command button. |
| `icon` | `string` | `''` | Azion icon class for the primary button's leading icon. |
| `items` | `SplitButtonItem[]` | `[]` | Actions rendered as rows in the attached overlay menu. Same name as ButtonGroup's actions. |
| `variant` | `'primary' \| 'secondary' \| 'outline'` | `'primary'` | Visual variant applied to both joined segments. |
| `size` | `'small' \| 'medium' \| 'large'` | `'large'` | Size token; affects height, padding, and typography. |
| `disabled` | `boolean` | `false` | Disables both segments and prevents the menu from opening. |
| `loading` | `boolean` | `false` | Shows a spinner on the primary button and takes the disabled status: both segments are disabled and the menu cannot open while it resolves. |
| `updateLabelOnSelect` | `boolean` | `false` | When true, selecting a menu action updates the primary button's label and icon to mirror that action and marks it as selected in the menu. Opt-in; the mirrored action is also reported as the primary `click`'s second argument, so the consumer decides what each segment does. |
| `disabledReason` | `string` | `''` | Why the actions are unavailable. While `disabled`, both segments stay focusable and carry this text as their description, shown by the browser on hover. |

Two-way values (`v-model:selectedKey`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `click` | `(event: MouseEvent, item: SplitButtonItem \| null)` | Fired by the primary command button on activation. `item` is the action currently mirrored on the primary segment when `updateLabelOnSelect` is on, otherwise `null`. Never fires while `disabled` or `loading`. |
| `item-click` | `(event: MouseEvent \| KeyboardEvent, item: SplitButtonItem)` | Fired when a menu action is selected. `event` is the pointer/keyboard event that activated the option; `item` is the matched `items` entry. The menu cannot open while `disabled` or `loading`, so it never fires in those states. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `trailing` | — | Drawn after the primary label, inside the primary button: the `Kbd` hint of the shortcut that runs the primary action (pair it with `aria-keyshortcuts`). The menu toggle and the menu rows never show it. |

## Assets

- Icons: every valid name is in [icons.md](../foundations/icons.md) (MCP `list_assets({ kind: "icons" })`). An unknown class renders nothing.

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:selectedKey` | `string \| null` | `null` | `update:selectedKey` | Value (`value`, else `label`) of the action the primary button mirrors when `updateLabelOnSelect` is on, via `defineModel('selectedKey')`. Bind it to read or restore the mirrored action; unbound, the control keeps its own. `null` shows the default `label` and `icon`. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `disabled`, `loading`
- `data-variant` mirrors the `variant` prop
- `data-size` mirrors the `size` prop
- `data-disabled` mirrors the `disabled` prop
- `data-loading` mirrors the `loading` prop
- `data-state` on the menu toggle: `open` | `closed` (provided by the composed `DropdownMenu.Trigger`)
- The menu opens below the whole control, its start edge lined up with the primary segment's start (the segments' wrapper is the `dropdown-menu-anchor`); where that would overflow the viewport it is clamped inside it
- When `loading`, the control takes the disabled status: the primary button shows the spinner over the disabled tokens and blocks activation (owned by `Button`), the menu toggle takes the disabled tokens and `aria-disabled` but not the native `disabled` attribute, so it keeps the focus a picked menu action gave back to it, and the composed `DropdownMenu` is disabled so the menu cannot open. No `click` or `item-click` is emitted while loading.
- With `disabledReason` set while `disabled`, both segments keep their place in the tab order (`aria-disabled`, not `disabled`) and carry the reason as their `title`, which assistive technology reads as their description; `click` is suppressed and the menu still cannot open.
- When `updateLabelOnSelect` mirrors an action whose entry is `disabled`, the primary button is disabled too (without `disabledReason`, which explains the whole control) and `click` never fires for it; the toggle stays enabled so another action can be picked.
- Empty `items`: the toggle stays enabled and the menu still opens, showing the empty state of the composed `DropdownMenu` (its catalog text, since SplitButton passes no `emptyTitle`); the primary segment is unaffected. Disable the control with `disabled` when there is nothing to offer.
- Not applicable: `readonly`, `invalid` and `error` (a SplitButton holds no value and no validation, and its menu holds no failed load); `disabled` and `loading` apply.

## Accessibility

- Keyboard map: `Tab` focuses each segment; `Enter`/`Space` activates the primary button; on the toggle `Enter`/`Space`/`Down` open the menu, arrows navigate items, `Esc` closes and returns focus to the toggle (behavior owned by `DropdownMenu`).
- ARIA: the primary button is a native `button`; the toggle exposes `aria-haspopup="menu"`, `aria-expanded`, and `aria-controls` via `DropdownMenu.Trigger` and carries an `aria-label`; the chevron icon is `aria-hidden`; `aria-busy` reflects the loading state. An `aria-describedby` passed to `SplitButton` lands on both segments (the primary button and the toggle), the elements that take focus; an `aria-keyshortcuts` lands on the primary button only, the control the shortcut runs; every other attribute stays on the wrapper. While `loading`, the toggle is `aria-disabled` and stays focusable, so the menu cannot be opened by pointer or keyboard and assistive tech perceives the whole control as non-interactive.
- Extension points: the wrapper carries `data-slot="split-button"` and the `data-testid` fallback `split-button` (the consumer's `data-testid` wins; inner ids are `split-button__primary`, `__toggle`, `__more`, `__menu` and `__item-<index>`); the segments' wrapper carries `data-slot="dropdown-menu-anchor"`. A consumer `class` and the other attributes land on the wrapper. The typed surface is the exported `SplitButtonProps`, `SplitButtonItem`, `SplitButtonVariant` and `SplitButtonSize`.
- WAI-ARIA patterns: `menu-button`. Each is checked by its shared pattern check from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Icons: each menu item's directional `icon` mirrors (`directionalIconClass`); the caret toggle points down and does not mirror.

## Responsive

- The control never wraps; on narrow screens keep the label short or move the actions into a `DropdownMenu` behind an `IconButton`.
- Touch: the hit area is 44 px minimum on coarse pointers. Both segments use the Button and IconButton touch-target spans (44 px tall); the spans grow only vertically, so a tap on the edge of one segment never opens or fires the other. The menu segment is at least 44 px wide (`pointer-coarse:min-w-11`), so its target is 44 × 44 at every size.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `splitButton.moreActions` | `More actions` | — |
| `splitButton.moreActionsFor` | `More actions for {label}` | — |

- Both toggle `aria-label` strings have no override prop: `More actions` (no label) and `More actions for {label}` change only through the locale catalog.
- The primary label and the action labels are consumer copy.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

The main action of a view with related alternatives in its menu, such as Save with Update and Duplicate: `variant="primary"` at `size="large"`, the defaults. A menu action can be disabled, as Delete is here.

File: `examples/split-button/default.vue`

#### Secondary

A second action beside the primary one that has alternatives of its own, such as Preview on mobile or on desktop. The variant applies to both joined segments.

File: `examples/split-button/secondary.vue`

#### Outline

A neutral action in a toolbar or a page header, beside other outlined controls, such as Export with a choice of formats.

File: `examples/split-button/outline.vue`

### Sizes

#### Sizes

The whole scale side by side: `small` (28px) for dense rows, `medium` (32px) beside medium fields and in page headers, `large` (40px, the default) for the main action of a view.

File: `examples/split-button/sizes.vue`

### States

#### Loading

Use while the action runs. The whole control takes the disabled status: a spinner replaces the primary icon, activation is blocked, the toggle is disabled, and the menu cannot open.

File: `examples/split-button/loading.vue`

#### Disabled

The actions are unavailable: both segments are inert and the menu cannot open. When the person can fix the cause, give the reason with `disabled-reason` instead.

File: `examples/split-button/disabled.vue`

#### Disabled reason

`disabled-reason` says why both segments are unavailable: they stay focusable, and the reason is also shown beside the control so keyboard and touch users can read it.

File: `examples/split-button/disabled-reason.vue`

### Behavior

#### Update label on select

Use when the last choice should become the next default, such as a deploy target. Opt-in: choosing a menu action swaps the primary button's label and icon to that action and marks the row selected. Open the menu and pick an action to see the primary segment update.

File: `examples/split-button/update-label-on-select.vue`

### Compositions

#### With shortcut

A reply form whose send action has a keyboard shortcut. The `trailing` slot puts the Command Enter key on the primary button, and `aria-keyshortcuts` names it there. Type a reply and press the keys to send it.

File: `examples/split-button/with-shortcut.vue`
