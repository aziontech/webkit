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

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Common mistakes](#common-mistakes) · [Related](#related) · [API](#api) · [States](#states) · [Accessibility](#accessibility) · [Examples](#examples)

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

The root `Field` provides `FieldInjectionKey` (`injection-key.ts`): a generated `controlId`, the reactive `invalid` / `disabled` / `required` / `readonly` flags (`readonly` drives only the `Field.Description` lock and `data-readonly`; the control takes its own `readonly`), `describedBy` (the ids of the mounted `Field.Description` and `Field.Error` parts), `labelId` (the id of the mounted `Field.Label`, which a control's popup such as the `Select` list is named by), `labelledBy` (the ids of the mounted `Field.Title` parts), `requiredId` (id of the hidden "Required" text in `Field.Label`), `requiredTextId` (`requiredId` while the Field is `required` and a `Field.Label` has registered that text as mounted, else `undefined`) and `register`. Controls read it through the shared `useFieldControl` composable; an explicit prop or attribute on the control always wins over the Field, except `aria-describedby`: the control's own ids are joined with the Field's description and error ids (deduplicated), so a consumer description never hides the Field's error. Composite controls (`Select`, `MultiSelect`, `PhoneInput`) consume the context on their root and provide `null` below it, so their inner search inputs never take the field id. Every part works outside a `Field` too (it then reads no state). Member names mirror the anatomy; there is no `Trigger`/`Content` pair: only a collapsible `Field.Set` opens, and its legend and group are the trigger and the panel.

**Context export.** `./field` also exports `useFieldContext` and the `FieldContext` type, so an app can write its own context-aware part without a fork; the composable throws a clear error outside `<Field>`.

### Field.Label

Import: `import FieldLabel from '@aziontech/ui/field-label'`

`<label>` whose `for` defaults to the Field's `controlId`; it carries an `id` (its own, else a generated one) and, unless it targets another control with `for`, registers it with the Field as `labelId`; appends the Required marker (a lone `*`, hidden from assistive tech) and, in a required Field, a `hidden` "Required" text (`requiredId`; the label registers it with the Field while mounted, as `Field.Description` registers its id, so `requiredTextId` names it only while it is in the page) when the Field is `required` or its own `required` prop is set (for a label set apart from its control, outside any Field), and, when `hint` is set, a `Hint` glyph placed beside the `<label>`, not inside it: the label and the glyph sit in an inline `<span data-slot="field-label-row">` (which takes the label's `flex-auto` in a horizontal Field), so the glyph's name (`More information`) never joins the labelled control's accessible name. With no `hint` the label renders alone, with no wrapper. When it wraps a `Field` it becomes a selectable card (border, padding, hover, focus ring, selected tokens when the control inside is `data-checked`).
- Props: `hint` (`string`, default `''`): short explanation, one to three sentences, in a `Hint` glyph that opens it on click. Clicking the glyph never toggles or focuses the labelled control.
- Events: _none_.
- Slots: `default`: label text, or a horizontal `Field` for a choice card.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `hint` | `string` | `''` | Short explanation appended as a Hint glyph that opens it on click. Empty renders no glyph. |
| `required` | `boolean` | `false` | Shows the Required marker without an enclosing Field, for a label set apart from its control. An enclosing Field's required sets it too. |

### Field.Description

Import: `import FieldDescription from '@aziontech/ui/field-description'`

guidance line in the label-sm text style; registers its id with the Field. Tone follows the Field: `readonly` (`--text-muted` with the `az-lock` glyph, `aria-hidden`, in the same one-line box as the error icon, so it sits on the first line) > `disabled` (`--text-muted`, no glyph) > `invalid` (`--text-danger`, only when no `Field.Error` is mounted) > `helper` (`--text-muted`). The lock marks a value that can never be edited here: a field disabled for a while, by a form that is saving, shows no lock, so it never reads as permanently locked. A required field keeps the helper tone: the Required marker on `Field.Label` says it is required, and no control shows a warning colour for it.
- Props: _none_. Events: _none_. Slots: `default`.

### Field.Error

Import: `import FieldError from '@aziontech/ui/field-error'`

validation message in `--text-danger` led by an `az az-circle-alert` icon (`aria-hidden`, test id `${testId}__icon`) held in a box one line tall (`h-lh`), so the icon is centred on the first line of the message and stays there when it wraps, `--spacing-2xs` from the text, with `role="alert"`; registers its id with the Field, and while it is mounted the Field counts as invalid (the control gets `aria-invalid`) even when the `invalid` prop is not set.
- Props: _none_. Events: _none_. Slots: `default`.

### Field.Group

Import: `import FieldGroup from '@aziontech/ui/field-group'`

vertical stack of fields; it is a `@container/field-group`, one of the containers `orientation="responsive"` can follow.
- Props: _none_. Events: _none_. Slots: `default`.

### Field.Set

Import: `import FieldSet from '@aziontech/ui/field-set'`

native `<fieldset>` without browser chrome, for a group of related fields or choices. It provides a light context: its `Field.Legend` registers its id, and a `Field.Description` or `Field.Error` placed in the set outside any `Field` registers there too, so a `RadioGroup` in the set with no other name is labelled by the legend and described by them (the `radiogroup` role needs its own name; the `<fieldset>` naming itself is not enough). The `<fieldset>` itself takes `aria-labelledby` pointing at the registered legend id (unless the consumer passes its own), so a legend `hint` glyph never joins the group's name. With `collapsible` it folds its first `Field.Group` (the fields) behind a disclosure button that its `Field.Legend` draws, the inline disclosure of `Reasoning`: a 16px chevron (`az-chevron-right`, `--text-muted`, `--text-default` on hover) that turns 90° when open (mirrored in right-to-left), the legend text as the label, `aria-expanded` and `aria-controls` pointing at the folded group, and `aria-describedby` pointing at the set's `Field.Description`, which stays visible in both states as the summary of the values in effect. The folded group grows from a `0fr` grid row (`data-slot="field-set-panel"`, test id `${groupTestId}__panel`), its content fading in. The set carries `data-collapsible` and `data-state="open|closed"`. The gap between the set's parts is the `--field-set-gap` custom property (`--spacing-md`, `--spacing-sm` when a `Field.Legend` is followed by a `Field.Description`), which the folded group also uses so it closes to nothing.
- Props: `collapsible` (`boolean`, default `false`): folds the `Field.Group` behind a disclosure button in the `Field.Legend`; `defaultOpen` (`boolean`, default `false`): initial open state while `v-model:open` is unbound.
- v-model: `open` (`boolean`, `update:open`): the open state of a collapsible set; unbound, it is local and starts from `defaultOpen`.
- Events: _none_. Slots: `default`: `Field.Legend`, an optional `Field.Description` (the closed summary) and the `Field.Group` of fields.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `collapsible` | `boolean` | `false` | Folds the FieldGroup of the set behind a disclosure button in its FieldLegend; a FieldDescription stays visible as the summary of the values in effect. |
| `defaultOpen` | `boolean` | `false` | Initial open state of a collapsible set when `v-model:open` is unbound. |
| `open` | `boolean` | `undefined` | Two-way value (`v-model:open`). |

### Field.Legend

Import: `import FieldLegend from '@aziontech/ui/field-legend'`

native `<legend>` captioning a `Field.Set`; it carries an `id` (its own, else a generated one) and registers it with the set. When `hint` is set, the legend holds an inline row of the caption text, a `<span data-slot="field-legend-text">` (test id `${testId}__text`) that takes the `id` instead of the `<legend>`, and a `Hint` glyph (test id `${testId}__hint`) after it, so whatever is labelled by that id (the `Field.Set`, a `RadioGroup` in it, or a raw `<fieldset aria-labelledby>` in a block) is named by the caption alone, never with `More information`.
- In a collapsible `Field.Set` the legend holds the disclosure button (test id `${testId}__trigger`, chevron `${testId}__chevron`) around the chevron and the caption text; the caption `<span data-slot="field-legend-text">` takes the `id`, so the set and the button are both named by the caption. A pointer-coarse touch target extends the button to 44px.
- Props: `type` (`'legend' \| 'label'`, default `'legend'`): `legend` titles a section, `label` matches a `Field.Label` for a group of choices; `hint` (`string`, default `''`): short explanation, one to three sentences, in a `Hint` glyph that opens it on click. Empty renders no glyph and no row.
- Events: _none_. Slots: `default`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `type` | `'legend' \| 'label'` | `'legend'` | Visual weight: `legend` titles a section, `label` matches a FieldLabel for a group of choices. |
| `hint` | `string` | `''` | Short explanation appended as a Hint glyph that opens it on click. Empty renders no glyph. |

### Field.Content

Import: `import FieldContent from '@aziontech/ui/field-content'`

column that holds the label/title and descriptions beside a control in a horizontal Field.
- Props: _none_. Events: _none_. Slots: `default`.

### Field.Title

Import: `import FieldTitle from '@aziontech/ui/field-title'`

title inside a choice card; registers its id with the Field so the card's `Checkbox` or `Switch` is named by it through `aria-labelledby` (the wrapping `Field.Label` makes the whole card the click target).
- Props: _none_. Events: _none_. Slots: `default`.

### Field.Separator

Import: `import FieldSeparator from '@aziontech/ui/field-separator'`

horizontal rule between fields, with optional centred text.
- Props: _none_. Events: _none_. Slots: `default`, optional text.

## States

- Visual states: `default`, `disabled`, `invalid`, `required`
- `data-orientation`: `vertical` | `horizontal` | `responsive`
- `data-invalid`, `data-disabled`, `data-required` mirror the props on the root; `data-invalid` is also set while a `Field.Error` is mounted
- `data-slot` identifies every part (`field`, `field-label`, `field-description`, `field-error`, `field-group`, `field-set`, `field-set-panel`, `field-legend`, `field-content`, `field-title`, `field-separator`)
- A collapsible `Field.Set`: `data-collapsible`, `data-state="open|closed"`
- Responsive: `orientation="responsive"` queries the nearest container (`@md:`), not only `Field.Group`: inside a Card, a drawer or dialog body (`@container/panel`), a settings section or a `Field.Group` it stacks the label above the control in a narrow box and puts them side by side from `@md`. With no container ancestor it stays vertical.

## Accessibility

- Keyboard map: the Field adds no keys; `Tab` reaches the control, and clicking `Field.Label` focuses or toggles it.
- ARIA: root `role="group"`; `Field.Label` `for`: control `id`; control `aria-describedby`: every mounted `Field.Description` and `Field.Error` id; control `aria-invalid` when the Field is `invalid` or a `Field.Error` is mounted; `required` / `aria-required` when it is `required`; `Field.Error` `role="alert"`; `Field.Set` is a native `fieldset` named by its `legend`; the `*` is `aria-hidden`; a control whose role cannot take `aria-required` (DatePicker, DateRangePicker, FileDropzone, TagEditor) adds `requiredTextId` to its `aria-describedby`, so a required Field with no `Field.Label` (a `Field.Title` or an outside label) points at no missing id.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it around every labelled control: `Field` + `Field.Label` + `Input` + `Field.Description`. The label targets the input and the input is described by the description, with no ids to wire.

File: `examples/field/default.vue`

### States

#### Required

Use it for a field the form cannot be sent without. `required` on the `Field` shows the label's Required marker from the first render and sets `required` on the input. The label's `hint` adds a glyph that opens a short note.

File: `examples/field/required.vue`

#### Disabled

Use it for a field that cannot be changed now. `disabled` on the `Field` disables the input it wraps; the description says why.

File: `examples/field/disabled.vue`

#### Invalid

Use it when a value fails validation. State lives on the `Field`: `invalid` sets `aria-invalid` on the input, and `Field.Error` is announced through `aria-describedby` next to the description.

File: `examples/field/invalid.vue`

#### Readonly

Use it for a value that can never be edited here, such as an account ID. `readonly` on the `Field` puts the lock glyph on `Field.Description`; set `readonly` on the control as well.

File: `examples/field/readonly.vue`

### Layout

#### Horizontal

Use it for a `Checkbox` or `Switch` with its label beside it. `orientation="horizontal"` puts the control beside a `Field.Content` that stacks its label and description.

File: `examples/field/horizontal.vue`

#### Responsive

Use it for settings rows. `orientation="responsive"` stacks the label above the control in a narrow container and puts them side by side once the nearest container (here the `Field.Group`) is wide enough.

File: `examples/field/responsive.vue`

### Compositions

#### Choice card

Use it for an option a person turns on with a title and a description. A `Field.Label` wrapping a horizontal `Field` becomes a selectable card: the whole card toggles the control and takes the selected tokens while it is checked. Replaces the v5 `field-checkbox-block`, `field-radio-block` and `field-switch-block`.

File: `examples/field/choice-card.vue`

#### Fieldset

Use it to group related fields under one caption. `Field.Set` + `Field.Legend` group the fields; a nested set with `type="label"` groups a radio choice. `Field.Group` stacks the fields and `Field.Separator` divides them.

File: `examples/field/fieldset.vue`

#### Collapsible field set

Use it to fold rarely changed settings under Advanced settings. `<Field.Set collapsible v-model:open>` turns the `Field.Legend` into the disclosure button (a chevron that turns 90°, `aria-expanded` and `aria-controls`), and the `Field.Group` grows from a `0fr` grid row. The `Field.Description` under the legend stays visible and states the values in effect, so a reader who never opens it still knows what will happen.

File: `examples/field/collapsible-field-set.vue`

#### Input group

Use it for a value with a fixed prefix or suffix, such as a domain. An `InputGroup` inside a `Field`: `InputGroup.Input` picks up the field's id, description and state like any other control.

File: `examples/field/input-group.vue`

#### Validation

Use it for a form validated on submit from one `errors` object; each `Field` reads its own entry. Required fields show the Required tag; the optional phone is unmarked. A failed submit moves focus to the first invalid field, the same rule `SchemaForm` applies.

File: `examples/field/validation.vue`
