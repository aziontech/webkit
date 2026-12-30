---
name: number-input
category: input
structure: monolithic
status: implemented
spec_version: 11
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=3714-10789&m=dev
  node_id: 3714:10789
checksum: 283b93c26dfcd1ccbfd904a04dddb1d62f5ef2164cb3f15e944897c61d1e9ac5
created: 2026-06-22
last_updated: 2026-12-30
---

# NumberInput — Component Spec

## Purpose

Numeric input field with optional increment/decrement spinner buttons. Use when the value is strictly numeric (counts, quantities, ports, thresholds, currency without formatting). Distinct from `input` because it enforces numeric type, supports `min`/`max`/`step`, and renders chevron-up/chevron-down controls on the trailing edge.

## When to use

- Capture a strictly numeric value (counts, quantities, ports, prices).

## When NOT to use

- The value is free text: use `input`.
- The user picks from a fixed set of numbers: use `select`.

## Related

- `input`: free-text sibling with the same field API.

## Best practices

- Set `min` / `max` / `step` to constrain input rather than validating after the fact.
- Use `inputmode="numeric"` semantics for mobile keyboards.
- Set `nullable` on an optional field (a port, a limit) so a cleared field stays unset (`null`) instead of falling back to `min ?? 0`.

## Usage

```vue
<script setup>
  import { ref } from 'vue'
  import NumberInput from '@aziontech/ui/number-input'

  const value = ref(1)
</script>

<template>
  <NumberInput
    v-model="value"
    :min="0"
    :max="100"
    :step="1"
    placeholder="Quantity"
  />
</template>
```

An optional field binds a `number | null` model and sets `nullable`:

```vue
<script setup>
  import { ref } from 'vue'
  import NumberInput from '@aziontech/ui/number-input'

  const port = ref(null)
</script>

<template>
  <NumberInput
    v-model="port"
    nullable
    :min="1"
    :max="65535"
    placeholder="Default port"
  />
</template>
```

## Props

| Prop          | Type                             | Default     | Required | JSDoc                                                               |
| ------------- | -------------------------------- | ----------- | -------- | ------------------------------------------------------------------- |
| `placeholder` | `string`                         | `''`        | false    | Text shown when the input is empty.                                 |
| `size`        | `'small' \| 'medium' \| 'large'` | `'medium'`  | false    | Size token; affects height, padding, and typography.                |
| `disabled`    | `boolean`                        | `false`     | false    | Disables interaction and applies disabled tokens.                   |
| `readonly`    | `boolean`                        | `false`     | false    | Marks the field as read-only; spinner buttons are inert.            |
| `invalid`     | `boolean`                        | `false`     | false    | Applies the invalid border/ring tokens.                             |
| `required`    | `boolean`                        | `false`     | false    | Marks the field as required for assistive tech.                     |
| `min`         | `number \| undefined`            | `undefined` | false    | Minimum allowed value; spinner stops at this bound.                 |
| `max`         | `number \| undefined`            | `undefined` | false    | Maximum allowed value; spinner stops at this bound.                 |
| `step`        | `number`                         | `1`         | false    | Increment used by the spinner buttons and arrow keys.               |
| `showButtons` | `boolean`                        | `true`      | false    | Renders the chevron-up/chevron-down spinner controls.               |
| `nullable`    | `boolean`                        | `false`     | false    | Lets a cleared field emit null instead of falling back to min or 0. |

## v-model

| Model     | Type                                        | Default | Emits               | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| --------- | ------------------------------------------- | ------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model` | `number` (`number \| null` with `nullable`) | `0`     | `update:modelValue` | The value via `defineModel`. While the person types, the model takes each valid number that is inside `min`/`max` and is left alone otherwise (an out-of-range or unfinished value such as `-` or `2` under `min=10` stays in the box, so a whole number can be typed); on commit (blur or Enter) the value is clamped to `min`/`max`, a cleared field falls back to `min ?? 0`, and the box is rewritten to the committed value. With `nullable` a cleared field emits `null` as it is typed and shows the placeholder, and the spinner on a `null` value starts at `min ?? 0` (clamped). The spinner and the stepping keys round the sum to the decimals of `step` and of the current value, so `0.2` plus a `0.1` step is `0.3`, never `0.30000000000000004`. The component is generic over `nullable`, so the model and `change` are typed `number` unless `nullable` is set. A comma typed or pasted as the decimal separator is read as a decimal point (`12,5` is `12.5`): the native number field would drop it and read `125`. A second separator is ignored. |

## Events

| Event    | Payload  | Notes                                                                                                                                                                                                                                                                                                           |
| -------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `change` | `number` | Emitted when the user commits the value: on blur or Enter after typing, and after each spinner press, `PageUp`/`PageDown`, `Shift`+arrow, `Home` or `End` that changes the value (native `ArrowUp`/`ArrowDown` fire their own change). With `nullable` the payload is `null` when the field is committed empty. |

## Slots

| Slot       | Scope | Notes                                                                    |
| ---------- | ----- | ------------------------------------------------------------------------ |
| `leading`  | —     | Content rendered before the input (e.g. `$`). Both slots: `aria-hidden`. |
| `trailing` | —     | Content rendered after the input, before the spinner buttons (e.g. `%`). |

## States

- Visual states: `default`, `hover`, `focus-visible`, `disabled`, `readonly`, `invalid`, `filled`, `empty` (a `nullable` field whose value is `null` shows the placeholder)
- `data-disabled` mirrors the `disabled` prop
- `data-invalid` mirrors the `invalid` prop
- `data-readonly` mirrors the `readonly` prop (no hover border, default cursor, as on `Input`)
- `data-size` mirrors the `size` prop
- The frame, its states, adornments and touch target are the private frame `Input` renders

## Motion & Animations

| Trigger                            | Animation / Transition                                            | Token                    | Reduced-motion fallback         |
| ---------------------------------- | ----------------------------------------------------------------- | ------------------------ | ------------------------------- |
| state change (hover/focus/invalid) | `transition-colors duration-moderate-01 ease-productive-entrance` | inline (matches catalog) | `motion-reduce:transition-none` |

## Tokens

| Region             | Token (TOKENS.md)      |
| ------------------ | ---------------------- |
| typography         | `.text-field`          |
| surface            | `var(--bg-surface)`    |
| text               | `var(--text-default)`  |
| placeholder        | `var(--text-muted)`    |
| spacing.x          | `var(--spacing-sm)`    |
| shape              | `var(--shape-control)` |
| ring               | `var(--ring-color)`    |
| ring-offset        | `var(--bg-canvas)`     |
| border             | `var(--border-input)`  |
| border (hover)     | `var(--border-strong)` |
| border (invalid)   | `var(--danger-border)` |
| surface (disabled) | `var(--bg-disabled)`   |
| text (disabled)    | `var(--text-disabled)` |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.2 AA)

- Visible focus: the field ring of `Input` (a 2px ring in `--ring-color`, 2px offset on `var(--input-ring-offset, var(--bg-canvas))`)
- Keyboard map: `Tab` focuses the input; `ArrowUp`/`ArrowDown` increment/decrement by `step`; `PageUp`/`PageDown`, or `Shift` with an arrow, by ten steps; `Home`/`End` jump to `min`/`max` when defined; `Enter` commits and emits `change`.
- Direction: the `<input>` sets `dir="auto"` once it holds a value (digits resolve to left-to-right inside right-to-left UI). An empty field sets no `dir`: it follows the page direction, so its placeholder sits at the inline start. A `dir` attribute overrides it.
- ARIA: `role="spinbutton"` on the input (native `<input type="number">` provides this); `aria-valuenow`, `aria-valuemin`, `aria-valuemax` mirror the props; `aria-invalid` mirrors `invalid`; `aria-required` mirrors `required`; spinner buttons have `aria-label` ("Increment" / "Decrement") and `tabindex="-1"` so keyboard users use arrow keys.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including the disabled state.
- `motion-reduce:transition-none` on animated state changes.
- Hit area: the two steppers sit side by side at the end of the field, decrement first, on every device: a 64 px column with a mouse (about 32 px each, at least 24 × 24 px at every size) and a 90 px column on a coarse pointer (at least 44 px each), where each carries an invisible `aria-hidden` child (`data-slot="touch-target"`) that extends its hit area to 44 px tall (the frame stops clipping on a coarse pointer so the hit area is not cut). Arrow keys are the primary keyboard interaction. The input fills the field's height, and the field also has `Input`'s touch target; a press on the frame focuses the input.
- WAI-ARIA patterns: `spinbutton`.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: the stepper buttons point up and down and do not mirror.
- Keyboard: no horizontal arrow-key logic.
- User data: the `<input>` sets `dir="auto"` while it holds a value; a `dir` attribute overrides it.

## Responsive

- Touch: `text-field` (`text-field-code` in the code face) draws the text at 12 px on a mouse and 16 px on a coarse pointer, at every `size`, so iOS Safari does not zoom the page when the field takes focus and a typed field reads like the picked fields beside it.

## Examples

- Default
- Sizes: one comparison file rendering every `size` value side-by-side.
- Disabled
- Invalid: justified: invalid is a primary visual state in Figma (8 of 27 variants) and the consumer needs a copy-pasteable example with the danger border applied.
- Optional: justified: `nullable` changes the model contract (a cleared field emits `null`), and an optional port needs a copy-pasteable example of that contract.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
