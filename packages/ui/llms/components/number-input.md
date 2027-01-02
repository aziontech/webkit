---
title: "Number Input"
description: "Numeric input field with optional increment/decrement spinner buttons."
import: "@aziontech/ui/number-input"
structure: monolithic
stability: ga
url: https://design.azion.run/components/number-input
md_url: https://design.azion.run/components/number-input.md
json_url: https://design.azion.run/components/number-input.json
---

# Number Input

> Numeric input field with optional increment/decrement spinner buttons. Use when the value is strictly numeric (counts, quantities, ports, thresholds, currency without formatting). Distinct from `input` because it enforces numeric type, supports `min`/`max`/`step`, and renders chevron-up/chevron-down controls on the trailing edge.

- Import: `import NumberInput from '@aziontech/ui/number-input'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [number-input.json](number-input.json)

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

## When to use

- Capture a strictly numeric value (counts, quantities, ports, prices).

## When not to use

- The value is free text: use `input`.
- The user picks from a fixed set of numbers: use `select`.

## Do

- Set `min` / `max` / `step` to constrain input rather than validating after the fact.
- Use `inputmode="numeric"` semantics for mobile keyboards.
- Set `nullable` on an optional field (a port, a limit) so a cleared field stays unset (`null`) instead of falling back to `min ?? 0`.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- Slot `#prefix` is now `#leading`.
- Slot `#suffix` is now `#trailing`.

## Related

- [input](input.md): free-text sibling with the same field API.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `placeholder` | `string` | `''` | Text shown when the input is empty. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Size token; affects height, padding, and typography. |
| `disabled` | `boolean` | `false` | Disables interaction and applies disabled tokens. |
| `readonly` | `boolean` | `false` | Marks the field as read-only; spinner buttons are inert. |
| `invalid` | `boolean` | `false` | Applies the invalid border/ring tokens. |
| `required` | `boolean` | `false` | Marks the field as required for assistive tech. |
| `min` | `number \| undefined` | `undefined` | Minimum allowed value; spinner stops at this bound. |
| `max` | `number \| undefined` | `undefined` | Maximum allowed value; spinner stops at this bound. |
| `step` | `number` | `1` | Increment used by the spinner buttons and arrow keys. |
| `showButtons` | `boolean` | `true` | Renders the chevron-up/chevron-down spinner controls. |
| `nullable` | `boolean` | `false` | Lets a cleared field emit null instead of falling back to min or 0. |

Two-way values (`v-model`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `change` | `number` | Emitted when the user commits the value: on blur or Enter after typing, and after each spinner press, `PageUp`/`PageDown`, `Shift`+arrow, `Home` or `End` that changes the value (native `ArrowUp`/`ArrowDown` fire their own change). With `nullable` the payload is `null` when the field is committed empty. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `leading` | — | Content rendered before the input (e.g. `$`). Both slots: `aria-hidden`. |
| `trailing` | — | Content rendered after the input, before the spinner buttons (e.g. `%`). |

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model` | `number` (`number \| null` with `nullable`) | `0` | `update:modelValue` | The value via `defineModel`. While the person types, the model takes each valid number that is inside `min`/`max` and is left alone otherwise (an out-of-range or unfinished value such as `-` or `2` under `min=10` stays in the box, so a whole number can be typed); on commit (blur or Enter) the value is clamped to `min`/`max`, a cleared field falls back to `min ?? 0`, and the box is rewritten to the committed value. With `nullable` a cleared field emits `null` as it is typed and shows the placeholder, and the spinner on a `null` value starts at `min ?? 0` (clamped). The spinner and the stepping keys round the sum to the decimals of `step` and of the current value, so `0.2` plus a `0.1` step is `0.3`, never `0.30000000000000004`. The component is generic over `nullable`, so the model and `change` are typed `number` unless `nullable` is set. A comma typed or pasted as the decimal separator is read as a decimal point (`12,5` is `12.5`): the native number field would drop it and read `125`. A second separator is ignored. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `disabled`, `readonly`, `invalid`, `filled`, `empty` (a `nullable` field whose value is `null` shows the placeholder)
- `data-disabled` mirrors the `disabled` prop
- `data-invalid` mirrors the `invalid` prop
- `data-readonly` mirrors the `readonly` prop (no hover border, default cursor, as on `Input`)
- `data-size` mirrors the `size` prop
- The frame, its states, adornments and touch target are the private frame `Input` renders

## Accessibility

- Keyboard map: `Tab` focuses the input; `ArrowUp`/`ArrowDown` increment/decrement by `step`; `PageUp`/`PageDown`, or `Shift` with an arrow, by ten steps; `Home`/`End` jump to `min`/`max` when defined; `Enter` commits and emits `change`.
- Direction: the `<input>` sets `dir="auto"` once it holds a value (digits resolve to left-to-right inside right-to-left UI). An empty field sets no `dir`: it follows the page direction, so its placeholder sits at the inline start. A `dir` attribute overrides it.
- ARIA: `role="spinbutton"` on the input (native `<input type="number">` provides this); `aria-valuenow`, `aria-valuemin`, `aria-valuemax` mirror the props; `aria-invalid` mirrors `invalid`; `aria-required` mirrors `required`; spinner buttons have `aria-label` ("Increment" / "Decrement") and `tabindex="-1"` so keyboard users use arrow keys.
- Hit area: the two steppers sit side by side at the end of the field, decrement first, on every device: a 64 px column with a mouse (about 32 px each, at least 24 × 24 px at every size) and a 90 px column on a coarse pointer (at least 44 px each), where each carries an invisible `aria-hidden` child (`data-slot="touch-target"`) that extends its hit area to 44 px tall (the frame stops clipping on a coarse pointer so the hit area is not cut). Arrow keys are the primary keyboard interaction. The input fills the field's height, and the field also has `Input`'s touch target; a press on the frame focuses the input.
- WAI-ARIA patterns: `spinbutton`.

## Right-to-left

- Icons: the stepper buttons point up and down and do not mirror.
- User data: the `<input>` sets `dir="auto"` while it holds a value; a `dir` attribute overrides it.

## Responsive

- Touch: `text-field` (`text-field-code` in the code face) draws the text at 12 px on a mouse and 16 px on a coarse pointer, at every `size`, so iOS Safari does not zoom the page when the field takes focus and a typed field reads like the picked fields beside it.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it for a whole number with known bounds, such as a quantity. It sits in a `Field` at the default `medium` size, with `min`, `max` and `step`, and the description names the range.

File: `examples/number-input/default.vue`

### Sizes

#### Sizes

Match the height of the fields around it: `small`, `medium` (the default) and `large`, stacked. Each input has its own `ref`, its own bounds (`min`/`max`) and its own step.

File: `examples/number-input/sizes.vue`

### States

#### Invalid

Use it inside a `Field` when the value breaks a rule, such as a plan limit. It shows the danger border and a `Field.Error` naming the limit. Interaction still works.

File: `examples/number-input/invalid.vue`

#### Disabled

Use `disabled` when the value cannot change right now. Typing, the spinner and the arrow keys are all blocked.

File: `examples/number-input/disabled.vue`

### Behavior

#### Optional

Use `nullable` for an optional number, such as an origin port. Clearing the field emits `null` and shows the placeholder; the spinner starts at `min` from an empty value.

File: `examples/number-input/optional.vue`
