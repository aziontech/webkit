# Switch

> Control-only pill toggle `Switch` (36×20 px). Two visual types: `default` (plain handle) and `privacy` (handle carries a `az-lock` / `az-lock-open` icon mirroring the toggled state; exactly one glyph renders, chosen by the toggled state with `v-if` / `v-else`, so the handle never shows both locks). No label or description — wrap it in a horizontal `Field` or a `Field.Label` choice card for labeled layouts, or place it bare where the label already exists outside the control (an ItemGroup row names the field with `Item.Title`). Because the bare form has no wrapper to defer to, the control owns its own `disabled` state.

- Import: `import Switch from '@aziontech/ui/switch'`
- Category: input · Surface: app · Structure: monolithic
- API as JSON: [switch.json](switch.json)

## When to use

- Use Switch for any on/off setting that applies at once — the answer for 'toggle'. For an on/off choice submitted with a form use Checkbox; to switch a view or mode in place use ToggleGroup.
- An on/off setting that takes effect as soon as it flips (enable a feature, turn a rule on).
- A row that already names the setting outside the control, such as an `item` row whose title is the label.
- A visibility or access toggle: `variant="privacy"` shows a closed lock when off and an open lock when on.

## Do

- The switch renders no text: give it an accessible name with `aria-label`, or `aria-labelledby` pointing at the visible label.
- Set `disabled` on the switch itself; it renders a native disabled button, so it leaves the tab order and ignores clicks and keys.
- Use `autofocus` to focus the switch when it mounts (a dialog whose first control it is).
- Keep `variant="default"` unless the setting is about visibility or access.

## Don’t

- The toggle needs its own label, description, or helper text in a form → wrap it in a horizontal `field` (`Field orientation="horizontal"` + `Field.Content`).
- The toggle should sit in a bordered card with a description → use a `field` choice card (`Field.Label` wrapping a horizontal `Field`).
- A text value that only applies while a feature is on → compose a `Field` with an `InputGroup` (`InputGroup.Input` + an `InputGroup.Addon` holding the switch).
- The choice is submitted with a form instead of applied immediately → use `checkbox`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [field](field.md) — a horizontal `Field` gives the switch its label and description; a `Field.Label` wrapping it is a card-style option.
- [input-group](input-group.md) — a text input with a trailing switch addon that enables it, inside a `Field`.
- [checkbox](checkbox.md) — boolean selection submitted with a form.
- [item](item.md) — list row whose title names a bare switch.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `variant` | `'default' \| 'privacy'` | `'default'` | false | Visual variant (`SwitchVariant`). `privacy` renders a lock icon inside the handle (closed when off, open when on). |
| `autofocus` | `boolean` | `false` | false | Moves focus to the switch once, when it mounts. |
| `disabled` | `boolean` | `false` | false | Disables interaction and applies the disabled tokens. |
| `readonly` | `boolean` | `false` | false | Shows the value but blocks changing it: the switch stays focusable and keeps its on or off look. |
| `invalid` | `boolean` | `false` | false | Marks the control invalid: sets `aria-invalid` and the danger border (unchecked). An enclosing `Field`'s `invalid` sets it too. |
| `name` | `string` | `''` | false | Form field name. Set, a hidden input inside the button submits `on` under this name while the switch is on and nothing while it is off, as a native checkbox does; `disabled` leaves it out. |
| `modelValue` | `boolean` | `false` | false | Two-way value (`v-model`). |

## v-model

| Model     | Type      | Default | Emits               | Notes                                                                                                                                          |
| --------- | --------- | ------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model` | `boolean` | `false` | `update:modelValue` | Toggled-on state via `defineModel`. Mirrors the Figma checked/on variant. Emitted when the user toggles the switch. Uncontrolled when unbound. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `checked`, `disabled`, `readonly`
- `data-checked` mirrors the `modelValue` prop (toggled-on state)
- `data-variant` mirrors the `variant` prop (`default` | `privacy`)
- `data-disabled` mirrors the `disabled` prop; the root is also natively `<button disabled>`, so it leaves the tab order and neither click nor `Space`/`Enter` emits `update:modelValue`. The disabled treatment is the `--bg-disabled` track + `--text-disabled` handle + `cursor-not-allowed` — token surfaces, never an opacity wash. It wins over the checked tokens, so a disabled switch reads locked in both the off and on positions. The treatment keys on the native `:disabled` state, so a switch inside a disabled `fieldset` reads disabled too. Locked on keeps a muted accent track (`--accent-mask`) inside the `--border-input` frame, with the handle in `--text-muted` on the on side, so a switch that is on and cannot be turned off never reads as an off one, in either theme; locked off keeps the `--bg-disabled` track and the `--text-disabled` handle. Where a setting is locked rather than unavailable, use `readonly` and say so in its description ("Always on for this plan.").
- `data-readonly` and `aria-readonly` mirror the `readonly` prop. A read-only switch keeps the enabled tokens of its position (the `--accent` track when on), stays in the tab order (so a tooltip or description explaining the lock is reachable), drops the hover wash, shows `cursor-default`, and neither click nor `Space`/`Enter` emits `update:modelValue`. Its hidden form value still submits, like a native read-only field.
- `data-invalid` mirrors `invalid` (own prop or the enclosing `Field`); with `aria-invalid` on the control, it paints the danger border while unchecked
- Hover applies an inset `var(--bg-hover)` overlay on both off and on tracks; disabled suppresses that overlay (`disabled:hover:shadow-none`) while keeping the element hit-testable so `cursor-not-allowed` is what the pointer shows
- Touch: an invisible `aria-hidden` span with `data-slot="touch-target"` (decision TT01) extends the hit area of the 36 × 20 px track to 24 px tall, and to 44 × 44 px on a coarse pointer.

## Accessibility

- Visible focus: `focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg-canvas)`.
- Keyboard map: `Tab` focuses; `Space` / `Enter` toggles. When `disabled`, the native `<button disabled>` root is skipped by `Tab` and both keys are inert; when `readonly`, it is focusable and both keys are inert.
- ARIA: `role="switch"` on the root; `aria-checked` mirrors `data-checked`; `aria-disabled` mirrors `data-disabled`; `aria-readonly` mirrors `data-readonly`. The lock icon in `variant="privacy"` is decorative — `aria-hidden="true"`.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons).
- `motion-reduce:transition-none motion-reduce:transform-none` on animated states.
- Touch target: the control is drawn 36×20; its `data-slot="touch-target"` hit area answers taps across 44×44 on a coarse pointer (TT01), so it needs no wrapper to be reachable on touch.
- Forced colors: the track border is `CanvasText` (`Highlight` when checked) and the handle opts out of forced colour adjustment (`forced-color-adjust: none`) to paint `CanvasText`, `Highlight` when checked and `GrayText` when disabled; without it the handle's background is forced to `Canvas` and disappears into the track. Tests: `src/test/forced-colors.test.ts`.
- WAI-ARIA patterns: `switch`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Examples

### Default

```vue
<script setup>
  import Field from '@aziontech/ui/field'
  import Switch from '@aziontech/ui/switch'
  import { ref } from 'vue'

  const notifications = ref(false)
</script>

<template>
  <Field orientation="horizontal">
    <Switch v-model="notifications" />
    <Field.Label>Email notifications</Field.Label>
  </Field>
</template>
```

### Variants

```vue
<script setup>
  import Field from '@aziontech/ui/field'
  import Switch from '@aziontech/ui/switch'
  import { ref } from 'vue'

  const deployAlerts = ref(false)
  const billingAlerts = ref(true)
  const privateProfile = ref(false)
  const privateRepository = ref(true)
</script>

<template>
  <Field.Group class="max-w-(--container-xs)">
    <Field orientation="horizontal">
      <Switch
        v-model="deployAlerts"
        variant="default"
      />
      <Field.Label>Deploy alerts</Field.Label>
    </Field>
    <Field orientation="horizontal">
      <Switch
        v-model="billingAlerts"
        variant="default"
      />
      <Field.Label>Billing alerts</Field.Label>
    </Field>
    <Field orientation="horizontal">
      <Switch
        v-model="privateProfile"
        variant="privacy"
      />
      <Field.Label>Private profile</Field.Label>
    </Field>
    <Field orientation="horizontal">
      <Switch
        v-model="privateRepository"
        variant="privacy"
      />
      <Field.Label>Private repository</Field.Label>
    </Field>
  </Field.Group>
</template>
```

### Disabled

```vue
<script setup>
  import Field from '@aziontech/ui/field'
  import Switch from '@aziontech/ui/switch'
  import { ref } from 'vue'

  const auditLog = ref(false)
  const mfa = ref(true)
</script>

<template>
  <Field.Group class="max-w-(--container-xs)">
    <Field
      orientation="horizontal"
      disabled
    >
      <Switch
        v-model="auditLog"
        disabled
      />
      <Field.Label>Export the audit log</Field.Label>
    </Field>
    <Field
      orientation="horizontal"
      disabled
    >
      <Switch
        v-model="mfa"
        disabled
      />
      <Field.Label>Require multi-factor authentication</Field.Label>
    </Field>
  </Field.Group>
</template>
```
