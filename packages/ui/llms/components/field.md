---
title: Field
description: "One composable form field that wraps **any** control (`Input`, `Textarea`, `Select`, `MultiSelect`, `NumberInput`, `PasswordInput`, `PhoneInput`, `InputGroup`, `Combobox`, `DatePicker`, `DateRangePicker`, `Checkbox`,…"
import: "@aziontech/ui/field"
structure: composition
stability: ga
url: https://design.azion.run/components/field
md_url: https://design.azion.run/components/field.md
json_url: https://design.azion.run/components/field.json
---

# Field

> One composable form field that wraps **any** control (`Input`, `Textarea`, `Select`, `MultiSelect`, `NumberInput`, `PasswordInput`, `PhoneInput`, `InputGroup`, `Combobox`, `DatePicker`, `DateRangePicker`, `Checkbox`, `RadioGroup`, `Switch`, `Slider`) with its label, description and error.

- Import (dot notation): `import Field from '@aziontech/ui/field'`
- Root only (tree-shakeable): `import FieldRoot from '@aziontech/ui/field-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [field.json](field.json)

The root `Field` owns the field state (`invalid`, `disabled`, `required`) and the ids, and shares them through `provide`/`inject`: the control picks up its `id`, `aria-describedby`, `aria-invalid`, `disabled` and `required` from the Field, `Field.Label` points its `for` at the control and shows the Required marker, and `Field.Description` / `Field.Error` register themselves so the control is described by them. Grouping parts (`Field.Set`, `Field.Legend`, `Field.Group`, `Field.Content`, `Field.Title`, `Field.Separator`) build fieldsets, choice cards and settings rows. One anatomy serves every control, so there is no per-control field wrapper.

## Usage

```vue
<script setup>
  import { ref } from 'vue'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import Checkbox from '@aziontech/ui/checkbox'

  const name = ref('')
  const terms = ref(false)
</script>

<template>
  <Field.Set>
    <Field.Legend>Account</Field.Legend>
    <Field.Description>Shown on invoices.</Field.Description>
    <Field.Group>
      <Field
        required
        :invalid="!name"
      >
        <Field.Label>Name</Field.Label>
        <Input
          v-model="name"
          autocomplete="name"
        />
        <Field.Description>Your full legal name.</Field.Description>
        <Field.Error v-if="!name">Enter your name.</Field.Error>
      </Field>
      <Field.Separator>Or</Field.Separator>
      <Field.Label>
        <Field orientation="horizontal">
          <Checkbox v-model="terms" />
          <Field.Content>
            <Field.Title>Accept the terms</Field.Title>
            <Field.Description>You can withdraw at any time.</Field.Description>
          </Field.Content>
        </Field>
      </Field.Label>
    </Field.Group>
  </Field.Set>
</template>
```

Folded settings: a collapsible set; the legend becomes the disclosure button and the description stays as the summary:

```vue
<template>
  <Field.Set
    v-model:open="advancedOpen"
    collapsible
  >
    <Field.Legend>Advanced settings</Field.Legend>
    <Field.Description>Timeout 3000 ms, 3 retries</Field.Description>
    <Field.Group>
      <Field>
        <Field.Label>Timeout (ms)</Field.Label>
        <NumberInput v-model="timeout" />
      </Field>
    </Field.Group>
  </Field.Set>
</template>
```

Tree-shaking alternative: the standalone root + each part from its own entry (no `Object.assign` compound pulled in):

```vue
<script setup>
  import Field from '@aziontech/ui/field-root'
  import FieldLabel from '@aziontech/ui/field-label'
  import FieldDescription from '@aziontech/ui/field-description'
  import FieldError from '@aziontech/ui/field-error'
  import FieldGroup from '@aziontech/ui/field-group'
  import FieldSet from '@aziontech/ui/field-set'
  import FieldLegend from '@aziontech/ui/field-legend'
  import FieldContent from '@aziontech/ui/field-content'
  import FieldTitle from '@aziontech/ui/field-title'
  import FieldSeparator from '@aziontech/ui/field-separator'
</script>
```

## When to use

- Use Field (Field.Label, Field.Description, Field.Error) around every form control; it wires the id, the required marker and the error for you. Field.Description and Field.Error also work alone, under a control that is not inside a Field; for an optional explanation beside a label (a click-open note) use Hint; information needed to fill the field goes in Field.Description.
- Any labelled form control: a text input, a select, a textarea, a password, a phone number, a slider.
- A checkbox, radio or switch with its label beside it (`orientation="horizontal"`).
- A selectable checkbox or switch card: `Field.Label` wrapping a horizontal `Field` (replaces the v5 `*-block` variants). For one choice among cards use `RadioGroup variant="card"`, never a radio inside a `Field.Label`.
- A group of related controls under one caption (`Field.Set` + `Field.Legend`), or a form section (`Field.Group`).
- Rarely changed settings folded under one caption (`Field.Set collapsible`, Advanced settings), with a `Field.Description` that states the values in effect while it is closed.

## When not to use

- A control with no visible label inside a toolbar or a table cell: render the control alone with an `aria-label`.
- A group of mutually exclusive cards with icons: use `radio-group` with `variant="card"`.
- A static key/value read-out: use `key-value-list`.

## Do

- Put the state on the `Field`, not on the control: `<Field invalid>` sets `aria-invalid` on the control and the invalid tone on `Field.Description`.
- Set `required` on the `Field` from the first render, never only after a submit: it shows the Required marker on `Field.Label` and sets `required` on the control, and nothing turns a warning colour. A required field submitted empty is `invalid`, with a `Field.Error` that says what to enter; it turns red only then.
- Let the Field own the ids. Pass an explicit `id` on the control and `for` on `Field.Label` only when another part of the page needs the id (focusing the first invalid field, an error summary link).
- Render `Field.Description` for guidance and `Field.Error` for a validation message; both are announced through `aria-describedby`. `Field.Error` has `role="alert"`, so render it only when there is an error.
- Choice cards: `<Field.Label><Field orientation="horizontal">control + Field.Content</Field></Field.Label>`. Never nest a choice card inside another `Field`; group cards with `Field.Set`.
- Use `orientation="responsive"` for settings rows that stack in a narrow container and sit side by side in a wide one; it follows the nearest container (a `Field.Group`, a Card, a dialog or drawer body).

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- On `Field.Legend`: `kind` is now `type`.

## Related

- [input-group](input-group.md): wraps an input with addons; put it inside a `Field` and use `InputGroup.Input` as the control.
- [phone-input](phone-input.md), `password-requirements`: a phone number control and the live password rules row, each placed inside a `Field`.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `orientation` | `'vertical' \| 'horizontal' \| 'responsive'` | `'vertical'` | Layout axis: label above the control, beside it, or beside it once the enclosing container (a FieldGroup, Card, drawer or dialog body) is wide enough. |
| `invalid` | `boolean` | `false` | Marks the field invalid: the control sets aria-invalid and FieldDescription switches to the invalid tone. |
| `disabled` | `boolean` | `false` | Disables the wrapped control and dims the field. |
| `required` | `boolean` | `false` | Shows the Required marker on FieldLabel and sets required on the wrapped control. |
| `readonly` | `boolean` | `false` | Marks a value that can never be edited here: FieldDescription shows the lock glyph; set readonly on the control as well. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | `Field.Label`, the control, `Field.Description`, `Field.Error` (or `Field.Content` beside the control in a horizontal field). |

### Parts

Props, events and slots of each part: [field/api.md](field/api.md).

- `Field.Label`: `@aziontech/ui/field-label`
- `Field.Description`: `@aziontech/ui/field-description`
- `Field.Error`: `@aziontech/ui/field-error`
- `Field.Group`: `@aziontech/ui/field-group`
- `Field.Set`: `@aziontech/ui/field-set`
- `Field.Legend`: `@aziontech/ui/field-legend`
- `Field.Content`: `@aziontech/ui/field-content`
- `Field.Title`: `@aziontech/ui/field-title`
- `Field.Separator`: `@aziontech/ui/field-separator`

## States

- Visual states: `default`, `disabled`, `invalid`, `required`
- `data-orientation`: `vertical` | `horizontal` | `responsive`
- `data-invalid`, `data-disabled`, `data-required` mirror the props on the root; `data-invalid` is also set while a `Field.Error` is mounted
- `data-slot` identifies every part (`field`, `field-label`, `field-description`, `field-error`, `field-group`, `field-set`, `field-set-panel`, `field-legend`, `field-content`, `field-title`, `field-separator`)
- A collapsible `Field.Set`: `data-collapsible`, `data-state="open|closed"`
- Responsive: `orientation="responsive"` queries the nearest container (`@md:`), not only `Field.Group`: inside a Card, a drawer or dialog body (`@container/panel`), a settings section or a `Field.Group` it stacks the label above the control in a narrow box and puts them side by side from `@md`, where the label keeps its own width up to half the row and the control takes the rest (give the labels of a stack of rows one basis, `class="@md:basis-32"`, to start their controls on one edge). With no container ancestor it stays vertical.
- Hit area: in a horizontal field the label answers across at least 24 px of height with a mouse and 44 px on a coarse pointer, through an invisible layer behind its text (a link in the label or the description stays clickable). On a coarse pointer the rows of a nested `Field.Group` sit 24 px apart, so two labels never overlap.

## Accessibility

- Keyboard map: the Field adds no keys; `Tab` reaches the control, and clicking `Field.Label` focuses or toggles it.
- ARIA: root `role="group"`; `Field.Label` `for`: control `id`; control `aria-describedby`: every mounted `Field.Description` and `Field.Error` id; control `aria-invalid` when the Field is `invalid` or a `Field.Error` is mounted; `required` / `aria-required` when it is `required`; `Field.Error` `role="alert"`; `Field.Set` is a native `fieldset` named by its `legend`; the `*` is `aria-hidden`; a control whose role cannot take `aria-required` (DatePicker, DateRangePicker, FileDropzone, TagEditor) adds `requiredTextId` to its `aria-describedby`, so a required Field with no `Field.Label` (a `Field.Title` or an outside label) points at no missing id.

## Examples

12 examples: Default, Required, Disabled, Invalid, Readonly, Horizontal, Responsive, Choice card, Fieldset, Collapsible field set, Input group, Validation. Each one with its summary and code: [field/examples.md](field/examples.md).
