---
name: switch
category: input
structure: monolithic
status: implemented
spec_version: 22
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=2027-1247
  node_id: 2027:1247
checksum: 29cc4f3a49788fbee40b58ca82692e35869308bcd49be1dff40e569f0cf929fb
created: 2026-05-22
last_updated: 2026-12-28
---

# Switch — Component Spec

## Purpose

Control-only pill toggle `Switch` (36×20 px). Two visual types: `default` (plain handle) and `privacy` (handle carries a `az-lock` / `az-lock-open` icon mirroring the toggled state; exactly one glyph renders, chosen by the toggled state with `v-if` / `v-else`, so the handle never shows both locks). No label or description: wrap it in a horizontal `Field` or a `Field.Label` choice card for labeled layouts, or place it bare where the label already exists outside the control (an ItemGroup row names the field with `Item.Title`). Because the bare form has no wrapper to defer to, the control owns its own `disabled` state.

## When to use

- Use Switch for any on/off setting that applies at once: the answer for 'toggle'. For an on/off choice submitted with a form use Checkbox; to switch a view or mode in place use ToggleGroup.
- An on/off setting that takes effect as soon as it flips (enable a feature, turn a rule on).
- A row that already names the setting outside the control, such as an `item` row whose title is the label.
- A visibility or access toggle: `variant="privacy"` shows a closed lock when off and an open lock when on.

## When NOT to use

- The toggle needs its own label, description, or helper text in a form: wrap it in a horizontal `field` (`Field orientation="horizontal"` + `Field.Content`).
- The toggle should sit in a bordered card with a description: use a `field` choice card (`Field.Label` wrapping a horizontal `Field`).
- A text value that only applies while a feature is on: compose a `Field` with an `InputGroup` (`InputGroup.Input` + an `InputGroup.Addon` holding the switch).
- The choice is submitted with a form instead of applied immediately: use `checkbox`.

## Related

- `field`: a horizontal `Field` gives the switch its label and description; a `Field.Label` wrapping it is a card-style option.
- `input-group`: a text input with a trailing switch addon that enables it, inside a `Field`.
- `checkbox`: boolean selection submitted with a form.
- `item`: list row whose title names a bare switch.

## Best practices

- The switch renders no text: give it an accessible name with `aria-label`, or `aria-labelledby` pointing at the visible label.
- Set `disabled` on the switch itself; it renders a native disabled button, so it leaves the tab order and ignores clicks and keys.
- Use `autofocus` to focus the switch when it mounts (a dialog whose first control it is).
- Keep `variant="default"` unless the setting is about visibility or access.

## Usage

```vue
<script setup>
  import Switch from '@aziontech/ui/switch'
  import { ref } from 'vue'

  const enabled = ref(false)
</script>

<template>
  <Switch
    v-model="enabled"
    variant="default"
  />
</template>
```

## Props

| Prop        | Type                     | Default     | Required | JSDoc                                                                                                                                                                                        |
| ----------- | ------------------------ | ----------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `variant`   | `'default' \| 'privacy'` | `'default'` | false    | Visual variant (`SwitchVariant`). `privacy` renders a lock icon inside the handle (closed when off, open when on).                                                                           |
| `autofocus` | `boolean`                | `false`     | false    | Moves focus to the switch once, when it mounts.                                                                                                                                              |
| `disabled`  | `boolean`                | `false`     | false    | Disables interaction and applies the disabled tokens.                                                                                                                                        |
| `readonly`  | `boolean`                | `false`     | false    | Shows the value but blocks changing it: the switch stays focusable and keeps its on or off look.                                                                                             |
| `invalid`   | `boolean`                | `false`     | false    | Marks the control invalid: sets `aria-invalid` and the danger border (unchecked). An enclosing `Field`'s `invalid` sets it too.                                                              |
| `name`      | `string`                 | `''`        | false    | Form field name. Set, a hidden input inside the button submits `on` under this name while the switch is on and nothing while it is off, as a native checkbox does; `disabled` leaves it out. |

## v-model

| Model     | Type      | Default | Emits               | Notes                                                                                                                                          |
| --------- | --------- | ------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model` | `boolean` | `false` | `update:modelValue` | Toggled-on state via `defineModel`. Mirrors the Figma checked/on variant. Emitted when the user toggles the switch. Uncontrolled when unbound. |

## Events

_none_

## Slots

| _none_ | — | — |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `checked`, `disabled`, `readonly`
- `data-checked` mirrors the `modelValue` prop (toggled-on state)
- `data-variant` mirrors the `variant` prop (`default` | `privacy`)
- `data-disabled` mirrors the `disabled` prop; the root is also natively `<button disabled>`, so it leaves the tab order and neither click nor `Space`/`Enter` emits `update:modelValue`. The disabled treatment is the `--bg-disabled` track + `--text-disabled` handle + `cursor-not-allowed`: token surfaces, never an opacity wash. It wins over the checked tokens, so a disabled switch reads locked in both the off and on positions. The treatment keys on the native `:disabled` state, so a switch inside a disabled `fieldset` reads disabled too. Locked on keeps a muted accent track (`--accent-mask`) inside the `--border-mark` frame, with the handle in `--text-muted` on the on side, so a switch that is on and cannot be turned off never reads as an off one, in either theme; locked off keeps the `--bg-disabled` track and the `--text-disabled` handle. Where a setting is locked rather than unavailable, use `readonly` and say so in its description ("Always on for this plan.").
- `data-readonly` and `aria-readonly` mirror the `readonly` prop. A read-only switch keeps the enabled tokens of its position (the `--accent` track when on), stays in the tab order (so a tooltip or description explaining the lock is reachable), drops the hover wash, shows `cursor-default`, and neither click nor `Space`/`Enter` emits `update:modelValue`. Its hidden form value still submits, like a native read-only field.
- `data-invalid` mirrors `invalid` (own prop or the enclosing `Field`); with `aria-invalid` on the control, it paints the danger border while unchecked
- Hover applies an inset `var(--bg-hover)` overlay on both off and on tracks; disabled suppresses that overlay (`disabled:hover:shadow-none`) while keeping the element hit-testable so `cursor-not-allowed` is what the pointer shows
- Touch: an invisible `aria-hidden` span with `data-slot="touch-target"` extends the hit area of the 36 × 20 px track to 24 px tall, and to 44 × 44 px on a coarse pointer.

## Motion & Animations

| Trigger            | Animation / Transition                                               | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback                                      |
| ------------------ | -------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------ |
| track color change | `transition-colors duration-moderate-01 ease-productive-entrance`    | inline (matches catalog)                               | `motion-reduce:transition-none`                              |
| handle slide       | `transition-transform duration-moderate-01 ease-productive-entrance` | inline (matches catalog)                               | `motion-reduce:transition-none motion-reduce:transform-none` |

The handle slides toward the inline end when checked: `translate-x-3.5` in LTR, `-translate-x-3.5` under `rtl:`, so on a right-to-left page the on position is the left end.

## Tokens

| Region                        | Token (TOKENS.md)                                                                              |
| ----------------------------- | ---------------------------------------------------------------------------------------------- |
| track (off) — background      | `var(--bg-surface)`                                                                            |
| track (off) — border          | `var(--border-mark)`                                                                          |
| track (on) — background       | `var(--accent)`                                                                                |
| handle (off) — fill           | `var(--text-muted)`                                                                            |
| handle (on) — fill            | `var(--accent-foreground)` (the ink paired with `--accent`, so the knob reads on the on track) |
| lock icon (off)               | `var(--bg-surface)`                                                                            |
| lock icon (on)                | `var(--accent)` (the track colour cut into the knob)                                           |
| lock icon (disabled, on)      | `var(--bg-surface)`, as the off lock, so a locked-on switch never shows an active accent       |
| track (hover) — overlay       | `var(--bg-hover)` (applies to both off and on tracks)                                          |
| track (disabled) — background | `var(--bg-disabled)` off; `var(--accent-mask)` on, so a locked-on switch keeps its on reading  |
| track (disabled) — border     | `var(--border-mark)`, off and on, so a locked-on track keeps its frame on a dark surface      |
| handle (disabled) — fill      | `var(--text-disabled)` off; `var(--text-muted)` on                                             |
| disabled — cursor             | `cursor-not-allowed`                                                                           |
| focus-visible ring            | `var(--ring-color)`                                                                            |
| shape — track                 | `rounded-(--shape-control)` (6px)                                                              |
| shape — handle                | `rounded-(--radius)` (4px — concentric with the track: track 6px − `px-0.5` inset 2px)         |

## Theme gaps

| Figma variable                                                                 | Temporary primitive                                                                                                         | Follow-up                                                                        |
| ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| handle fill (off) — Figma `--surface-300` (#b2b2b2)                            | inline `bg-(--text-muted)` (closest semantic)                                                                               | `TODO: introduce semantic --fg-handle (or equivalent) in TOKENS.md`              |

## Accessibility (WCAG 2.2 AA)

- Visible focus: `focus-ring-offset`.
- Keyboard map: `Tab` focuses; `Space` / `Enter` toggles once per press (a held key does not repeat it); `Enter` with `⌘` or `Ctrl` never toggles and goes to the form's or page's shortcut. When `disabled`, the native `<button disabled>` root is skipped by `Tab` and both keys are inert; when `readonly`, it is focusable and both keys are inert.
- ARIA: `role="switch"` on the root; `aria-checked` mirrors `data-checked`; `aria-disabled` mirrors `data-disabled`; `aria-readonly` mirrors `data-readonly`. The lock icon in `variant="privacy"` is decorative: `aria-hidden="true"`.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons).
- `motion-reduce:transition-none motion-reduce:transform-none` on animated states.
- Touch target: the control is drawn 36×20; its `data-slot="touch-target"` hit area answers taps across 44×44 on a coarse pointer, so it needs no wrapper to be reachable on touch.
- Forced colors: the track border is `CanvasText` (`Highlight` when checked) and the handle opts out of forced colour adjustment (`forced-color-adjust: none`) to paint `CanvasText`, `Highlight` when checked and `GrayText` when disabled; without it the handle's background is forced to `Canvas` and disappears into the track. Tests: `src/test/forced-colors.test.ts`.
- WAI-ARIA patterns: `switch`.

## Examples

- Default
- Privacy: use for a toggle that opens access, shown off and on: `variant="privacy"` adds a lock (off) or lock-open (on) icon inside the handle.
- Disabled: the mutually-exclusive `disabled` state, rendered in both the off and on positions (locked on keeps a muted accent track, so on and off stay apart).
- Readonly: use when a setting is locked rather than unavailable: `readonly` keeps the on look and the tab stop, a click changes nothing, and the description says why (Always on for this plan).
- Invalid: use when a setting must be on for the rest of the configuration to work: the enclosing `Field`'s `invalid` sets `aria-invalid` and the danger border, drawn while the switch is off, and `Field.Error` says how to fix it.

<!-- Sizes is omitted: the component has no `size` prop (Figma documents a single 36×20 size). -->

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
