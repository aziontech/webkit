---
title: Switch
description: "Control-only pill toggle `Switch` (36×20 px)."
import: "@aziontech/ui/switch"
structure: monolithic
stability: ga
url: https://design.azion.run/components/switch
md_url: https://design.azion.run/components/switch.md
json_url: https://design.azion.run/components/switch.json
---

# Switch

> Control-only pill toggle `Switch` (36×20 px). Two visual types: `default` (plain handle) and `privacy` (handle carries a `az-lock` / `az-lock-open` icon mirroring the toggled state; exactly one glyph renders, chosen by the toggled state with `v-if` / `v-else`, so the handle never shows both locks). No label or description: wrap it in a horizontal `Field` or a `Field.Label` choice card for labeled layouts, or place it bare where the label already exists outside the control (an ItemGroup row names the field with `Item.Title`). Because the bare form has no wrapper to defer to, the control owns its own `disabled` state.

- Import: `import Switch from '@aziontech/ui/switch'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [switch.json](switch.json)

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

## When to use

- Use Switch for any on/off setting that applies at once: the answer for 'toggle'. For an on/off choice submitted with a form use Checkbox; to switch a view or mode in place use ToggleGroup.
- An on/off setting that takes effect as soon as it flips (enable a feature, turn a rule on).
- A row that already names the setting outside the control, such as an `item` row whose title is the label.
- A visibility or access toggle: `variant="privacy"` shows a closed lock when off and an open lock when on.

## When not to use

- The toggle needs its own label, description, or helper text in a form: wrap it in a horizontal `field` (`Field orientation="horizontal"` + `Field.Content`).
- The toggle should sit in a bordered card with a description: use a `field` choice card (`Field.Label` wrapping a horizontal `Field`).
- A text value that only applies while a feature is on: compose a `Field` with an `InputGroup` (`InputGroup.Input` + an `InputGroup.Addon` holding the switch).
- The choice is submitted with a form instead of applied immediately: use `checkbox`.

## Do

- The switch renders no text: give it an accessible name with `aria-label`, or `aria-labelledby` pointing at the visible label.
- Set `disabled` on the switch itself; it renders a native disabled button, so it leaves the tab order and ignores clicks and keys.
- Use `autofocus` to focus the switch when it mounts (a dialog whose first control it is).
- Keep `variant="default"` unless the setting is about visibility or access.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `focused` was removed: use autofocus to focus it on mount.
- `kind` is now `variant`.

## Related

- [field](field.md): a horizontal `Field` gives the switch its label and description; a `Field.Label` wrapping it is a card-style option.
- [input-group](input-group.md): a text input with a trailing switch addon that enables it, inside a `Field`.
- [checkbox](checkbox.md): boolean selection submitted with a form.
- [item](item.md): list row whose title names a bare switch.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `'default' \| 'privacy'` | `'default'` | Visual variant (`SwitchVariant`). `privacy` renders a lock icon inside the handle (closed when off, open when on). |
| `autofocus` | `boolean` | `false` | Moves focus to the switch once, when it mounts. |
| `disabled` | `boolean` | `false` | Disables interaction and applies the disabled tokens. |
| `readonly` | `boolean` | `false` | Shows the value but blocks changing it: the switch stays focusable and keeps its on or off look. |
| `invalid` | `boolean` | `false` | Marks the control invalid: sets `aria-invalid` and the danger border (unchecked). An enclosing `Field`'s `invalid` sets it too. |
| `name` | `string` | `''` | Form field name. Set, a hidden input inside the button submits `on` under this name while the switch is on and nothing while it is off, as a native checkbox does; `disabled` leaves it out. |

Two-way values (`v-model`) are in [v-model](#v-model).

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model` | `boolean` | `false` | `update:modelValue` | Toggled-on state via `defineModel`. Mirrors the Figma checked/on variant. Emitted when the user toggles the switch. Uncontrolled when unbound. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `checked`, `disabled`, `readonly`
- `data-checked` mirrors the `modelValue` prop (toggled-on state)
- `data-variant` mirrors the `variant` prop (`default` | `privacy`)
- `data-readonly` and `aria-readonly` mirror the `readonly` prop. A read-only switch keeps the enabled tokens of its position (the `--accent` track when on), stays in the tab order (so a tooltip or description explaining the lock is reachable), drops the hover wash, shows `cursor-default`, and neither click nor `Space`/`Enter` emits `update:modelValue`. Its hidden form value still submits, like a native read-only field.
- `data-invalid` mirrors `invalid` (own prop or the enclosing `Field`); with `aria-invalid` on the control, it paints the danger border while unchecked
- Touch: an invisible `aria-hidden` span with `data-slot="touch-target"` extends the hit area of the 36 × 20 px track to 24 px tall, and to 44 × 44 px on a coarse pointer.

## Accessibility

- Keyboard map: `Tab` focuses; `Space` / `Enter` toggles once per press (a held key does not repeat it); `Enter` with `⌘` or `Ctrl` never toggles and goes to the form's or page's shortcut. When `disabled`, the native `<button disabled>` root is skipped by `Tab` and both keys are inert; when `readonly`, it is focusable and both keys are inert.
- ARIA: `role="switch"` on the root; `aria-checked` mirrors `data-checked`; `aria-disabled` mirrors `data-disabled`; `aria-readonly` mirrors `data-readonly`. The lock icon in `variant="privacy"` is decorative: `aria-hidden="true"`.
- WAI-ARIA patterns: `switch`. Each is checked by its shared pattern check from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use for a setting that takes effect as soon as it is turned on or off, such as email notifications: `variant="default"` in a horizontal `Field`, so its label sits beside it. The handle carries no icon, off or on.

File: `examples/switch/default.vue`

#### Privacy

Use for a toggle that opens access, shown off and on: `variant="privacy"` adds a lock (off) or lock-open (on) icon inside the handle. Label the access it grants (Public profile), never a Private one.

File: `examples/switch/privacy.vue`

### States

#### Disabled

Use when a setting is unavailable, shown off and on. The lock reads the same either way, because the disabled track and handle tokens win over the checked ones, and neither click nor Space or Enter emits.

File: `examples/switch/disabled.vue`

#### Readonly

Use when a setting is locked rather than unavailable: `readonly` keeps the on look and the tab stop, a click changes nothing, and the description says why (Always on for this plan).

File: `examples/switch/readonly.vue`

#### Invalid

Use when a setting must be on for the rest of the configuration to work: the enclosing `Field`'s `invalid` sets `aria-invalid` and the danger border, drawn while the switch is off, and `Field.Error` says how to fix it. For a choice submitted with a form, such as accepting terms, use a Checkbox.

File: `examples/switch/invalid.vue`
