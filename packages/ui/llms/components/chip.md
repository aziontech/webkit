---
title: Chip
description: "Use Chip when the person can remove or select the token (applied filters, picked values); a read-only word is a Tag, and a number is a Badge."
import: "@aziontech/ui/chip"
structure: monolithic
stability: ga
url: https://design.azion.run/components/chip
md_url: https://design.azion.run/components/chip.md
json_url: https://design.azion.run/components/chip.json
---

# Chip

> Use Chip when the person can remove or select the token (applied filters, picked values); a read-only word is a Tag, and a number is a Badge. A Chip is a compact, pill-shaped token that labels a discrete value the user has applied: most often a filter on a data view. Unlike `tag` (a read-only status/category badge with severity color coding), a Chip carries no severity and exposes an optional trailing remove control: when `removable` is set, it renders a real `<button>` that emits `remove`, so the consumer can drop the value from a collection.

- Import: `import Chip from '@aziontech/ui/chip'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [chip.json](chip.json)

This is the token consumed by the data table's `#filters` slot (`<Chip :label="f.label" removable @remove="dropFilter(f)" />`): each active filter becomes one removable Chip, and dismissing it removes that filter. Reach for a Chip when a value is user-applied and dismissible; reach for `tag` when it is a static status or category indicator. `variant` covers the three jobs a chip does in a filter surface, so a consumer never restyles the component to get one of them: - **`filled`**: a value that IS applied. The grey `--bg-selected` fill on the shared border, plus `--shadow-sm`: the loudest of the three, because it is state. This is the applied-filter chip of the console's filter bar. - **`outline`**: a value the user COULD apply. The `--bg-surface` fill and the shared border, no shadow: it recedes to an offer without becoming disabled, so a filter vocabulary can stay on screen instead of hiding inside a menu. - **`dashed`**: the control that CREATES a chip ("Add filter"). A dashed outline is the standing convention for "add another one of these", which is what separates the thing that makes filters from the things that are filters. **Selected is a mode, not a variant.** `selectable` turns the chip into a toggle: activating it flips the `selected` model (`v-model:selected`), and the state stays after the click until the chip is activated again. It is independent of `variant`: `filled` marks an applied filter and never means "selected", so a selectable chip of any variant paints its selected state the same way (`--bg-selected` fill, `--border-selected` outline) and announces it as `aria-pressed`. Because `filled` already wears the `--bg-selected` fill, a `filled` toggle shows its on state by the outline alone; a row of toggles is `outline`. Reach for `selectable` when a set of chips is a row of toggles (quick filters, facets); keep `clickable` when activation opens or does something without holding a state. **Presence is the consumer's, not the chip's.** `remove` fires the moment the control is activated; the chip does not animate itself away or unmount itself. A chip that hid itself on remove could only ever serve the one case where removing it also destroys it: a filter bar where a removed value stays on screen as an `outline` offer was impossible, because the instance stayed invisible forever. Exit motion, if wanted, belongs to whatever owns the list (a `TransitionGroup` around the group).

## Usage

```vue
<script setup>
  import Chip from '@aziontech/ui/chip'
</script>

<template>
  
  <Chip
    label="Active"
    variant="filled"
    size="medium"
    clickable
    removable
    @click="onEdit"
    @remove="onRemove"
  />
  
  <Chip
    label="Status"
    variant="outline"
    size="medium"
    clickable
    @click="onPick"
  />
  
  <Chip
    label="Add filter"
    variant="dashed"
    size="medium"
    clickable
    @click="onAdd"
  />
</template>
```

A selectable chip is a toggle whose state is the `selected` model; it keeps that state after the click:

```vue
<script setup>
  import { ref } from 'vue'
  import Chip from '@aziontech/ui/chip'

  const production = ref(true)
  const staging = ref(false)
</script>

<template>
  <Chip
    v-model:selected="production"
    label="Production"
    variant="outline"
    size="medium"
    selectable
  />
  <Chip
    v-model:selected="staging"
    label="Staging"
    variant="outline"
    size="medium"
    selectable
  />
</template>
```

Without `v-model:selected` the chip is uncontrolled and holds its own state, starting unselected.

## When to use

- Represent a selectable or removable token: active filters, multi-select values, entered keywords.
- Represent a value that is _available_ but not applied (`variant="outline"`), so the set of things a view can be narrowed by stays visible.
- Represent the "add another" affordance for such a set (`variant="dashed"`).
- Represent a row of toggles that each hold an on/off state (`selectable` + `v-model:selected`).
- The element is interactive (clickable / dismissible).

## When not to use

- It is a static count or one-glance status: use `badge`.
- It is a static descriptive label/category with no interaction: use `tag`.

## Do

- When removable, expose an accessible remove control with a clear label.
- Group related chips in a `chip-group` rather than ad-hoc layout.
- Do: draw an applied filter as `variant="filled"` (the default), the grey fill is what says "this narrows the view"; draw the values it could still take as `outline`, and "Add filter" as `dashed`.
- Do: make a row of toggles `outline` + `selectable`, so off reads as surface and on as the selected fill and outline.
- Don't: restyle a chip's fill with a class (`bg-(--bg-muted)`, `bg-(--bg-surface)`) to get the applied or the available look; pick the `variant`.
- Don't: use `filled` for a value that is merely offered; the fill would claim it is applied.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `kind` is now `variant`; values: `outlined` → `outline`, `transparent` → `ghost`.

## Related

- [badge](badge.md): static count/short-value indicator.
- [tag](tag.md): static labelled status/category chip.
- [tooltip](tooltip.md): composed by the remove control to name what it removes.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Fallback text when the default slot is empty. |
| `variant` | `'filled' \| 'outline' \| 'dashed'` | `'filled'` | Visual variant. Filled (grey fill) is an applied value, outlined an available one, dashed the control that adds one. |
| `size` | `'small' \| 'medium'` | `'medium'` | Size token; `small` is a fixed 24px, `medium` a fixed 32px. |
| `removable` | `boolean` | `false` | When true, renders a trailing remove button that emits `remove`. |
| `clickable` | `boolean` | `false` | When true, the chip body becomes interactive (a native `<button type="button">`) and emits `click` on activation (click / Enter / Space). |
| `selectable` | `boolean` | `false` | When true, the chip becomes a toggle: activating it flips the `selected` model and emits `click`. |
| `disabled` | `boolean` | `false` | Suppresses activation, toggling and removal. |

Two-way values (`v-model:selected`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `remove` | `(event: MouseEvent, label: string)` | Fires when `removable` is true and the remove button is activated (click / Enter / Space), **immediately** — the chip does not hide or unmount itself first, so the consumer decides whether the chip disappears, stays, or becomes an `outline` offer. `label` is the chip's `label` prop, identifying which chip was removed. |
| `click` | `(event: MouseEvent \| KeyboardEvent, label: string)` | Fires only when `clickable` or `selectable` is true, `disabled` is false, and the chip body is activated — by pointer, or `Enter` / `Space` while the chip button is focused. `label` identifies which chip was clicked. When `selectable`, the `selected` model is already flipped when `click` fires. The trailing remove button stops propagation, so activating it emits `remove` only, never `click`. `update:selected` comes from `v-model:selected`. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Chip content; falls back to `label` when empty. |

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:selected` | `boolean` | `false` | `update:selected` | Whether a selectable chip is toggled on. Flipped on every activation while `selectable` and not `disabled`; ignored otherwise. Uncontrolled when unbound. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`
- `data-variant` mirrors the `variant` prop (`filled` | `outline` | `dashed`)
- `data-size` mirrors the `size` prop (`small` | `medium`)
- `data-removable` is present when the `removable` prop is true
- `data-clickable` is present when the chip is interactive (`clickable` or `selectable`) and not `disabled`
- `data-selected` is present when `selectable` is true and the `selected` model is true
- `data-disabled` is present when the `disabled` prop is true
- When `disabled`, an interactive chip's button is a native disabled `<button>` (not focusable), activation, toggling and removal are suppressed, the text drops to `--text-disabled` with `cursor-not-allowed`, and the remove button is a disabled `<button>`. The root also carries `aria-disabled="true"`, so the dimmed text is exposed as part of a disabled control, the case WCAG 1.4.3 exempts from contrast.
- The remove button (when `removable`) is always independently focusable and shows its own focus ring on `focus-visible`. It carries a **`tooltip`** naming what it removes, shown on hover and on keyboard focus: in a row of chips four identical `×` controls sit side by side, and the field name is what tells them apart.
- Remove geometry: the button is a square hit box, 24px in `medium` and 16px in `small`, 4px from the top, bottom and end of the pill, so it is concentric with the end cap. The `×` glyph sits in a 12px box centred in the button, scaled to about 10px (`scale-83`) in `medium` and 8px (`scale-67`) in `small`.

## Accessibility

- Keyboard map: when `clickable` or `selectable` (and not `disabled`), the chip is a native `<button>`, so it is in the tab order and `Enter` / `Space` activate it with a real DOM click, which emits `click` (and, when `selectable`, toggles `selected`). A real click is what lets a chip serve as an overlay trigger: `Popover.Trigger` and friends open on the DOM click that bubbles out of their child. When `removable`, `Tab` reaches the remove button and `Enter` / `Space` activate it and emit `remove`. When a chip is both interactive and `removable`, the root is a `<span>` and the button, with `aria-pressed`, is an inner body element (`data-slot="chip-body"`, testid `<testid>__body`) that holds the label; the remove button sits beside it, not inside it, because a button inside a button is `nested-interactive`. The root keeps the click handler and draws the focus ring when the body is focused (`has-[[data-slot=chip-body]:focus-visible]`). Tab order is body, then remove button.
- ARIA: when neither `clickable` nor `selectable`, the root is a non-interactive `<span>` container; when either is set, the chip is a native `<button type="button">`. A `selectable` chip is a toggle button: `aria-pressed="true|false"` mirrors the `selected` model and flips on every activation, so the state is announced, not only painted. When `disabled`, the root carries `aria-disabled="true"` (interactive or not) and an interactive chip's button is natively disabled; the remove control is a native disabled `<button>`. The remove control is a real `<button type="button">`; the `az az-x` glyph is `aria-hidden="true"`. Its `aria-label` and its tooltip text are **the same derived string** (`Remove <label>` when `label` is set, `Remove` otherwise) so what is shown and what is announced cannot drift.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use for a value that is already applied, such as a filter on a list: `variant="filled"`, the grey fill and the default, each Chip rendering its `label`. In a filter surface the applied values read first, then the available ones, then the control that adds one.

File: `examples/chip/default.vue`

#### Outline

Use `variant="outline"` for a value the person can apply but has not, such as a filter they can open; it reads after the applied values.

File: `examples/chip/outline.vue`

#### Dashed

Use `variant="dashed"` for the control that adds a value, such as Add filter at the end of a filter row.

File: `examples/chip/dashed.vue`

### Sizes

#### Sizes

Both sizes side by side: `small` (a fixed 24px) where rows are dense, `medium` (a fixed 32px, the default) everywhere else.

File: `examples/chip/sizes.vue`

### States

#### Disabled

Use when a chip cannot change right now: the remove button and the clickable body do not respond and read as unavailable.

File: `examples/chip/disabled.vue`

### Content

#### With avatar

Use for people, such as the members of a team: an `Avatar` before the name in the default slot, with `label` still set so the remove button reads Remove Jane Doe. The chip tightens its start padding around the avatar and draws it at 24px in a `medium` chip and 16px in a `small` one; an image avatar falls back to initials.

File: `examples/chip/with-avatar.vue`

### Behavior

#### Removable

Use when the person can take an applied value away: the × button emits `remove` immediately. The chip does not hide itself; the consumer decides whether it disappears, stays, or becomes an `outline` offer.

File: `examples/chip/removable.vue`

#### Clickable

Use when the chip opens or edits its value: the interactive body emits `click` on pointer or keyboard (Enter or Space).

File: `examples/chip/clickable.vue`

#### Selectable

Use for a set of toggles, such as the environments a list shows: selectable chips toggle their `selected` model on pointer or keyboard (Enter or Space) and keep it after the click, exposed as `aria-pressed`. Selection is a mode, not a variant: these are `outline` chips, and `filled` would still mean an applied filter.

File: `examples/chip/selectable.vue`
