# Fields and labels

The `Field` wrapper, stacked fields (Approach B), labels, required, groups, native input hints,
read-only and disabled fields. It is a reference file of [Forms](../SKILL.md). Settings rows are in
[Settings rows](settings-rows.md), and when an error shows is in
[Validation, submit and saving](submit.md).

## Wrap every control in a `Field`

Azion UI ships **one** form-field component, `Field` (`@aziontech/ui/field`), and wraps **any** control
in it: `Input`, `Textarea`, `Select`, `MultiSelect`, `NumberInput`, `PasswordInput`, `PhoneInput`,
`InputGroup` (with `InputGroup.Input`), `Checkbox`, `RadioGroup`, `Switch`, `Slider`, `DatePicker`,
`DateRangePicker`, `Combobox`, `OtpInput`, `TagEditor`, `LanguageSelect`. **Default to a `Field`**; leave
a control bare only when no label belongs next to it.

- **`Field` (preferred):** `<Field>` + `<Field.Label>` + the control + `<Field.Description>` /
  `<Field.Error>`. State lives on the Field (`<Field required :invalid :disabled>`) and the control
  reads its `id`, `aria-describedby`, `aria-invalid`, `disabled` and `required` from it; `Field.Label`
  points `for` at the control and shows the Required marker; `Field.Description` takes its tone
  (disabled, then invalid, then helper) from the Field. The accessible-name / error-association rules
  below are satisfied **by construction**.
- **Extra help on a field:** `Field.Description` first (always visible); detail some people want goes in
  `<Field.Label hint="…">`, a Hint glyph that opens a short note on click. Never a typed `?`, a boxed icon
  button or a long `Tooltip` beside a label ([In-product help](../../azion-ui-in-product-help/SKILL.md)).
- **Checkbox, switch:** `<Field orientation="horizontal">` with the control first and a
  `<Field.Content>` holding `Field.Label` + `Field.Description`.
- **One of a few (radios):** always `<RadioGroup v-model>` with a `RadioGroup.Item` per option
  (`description` for the line under it); `variant="card"` for bordered option cards. Never compose a
  radio by hand inside `Field.Label`.
- **Checkbox and switch cards** (a bordered option with a title and description): `<Field.Label>` wrapping a
  horizontal `<Field>` with the control and `<Field.Content>` (`Field.Title` + `Field.Description`).
  Group cards with `<Field.Set>` + `<Field.Legend>`, never inside another `Field`.
- **Loose (the bare control):** only when the label lives elsewhere: a control in an `Item.Actions`
  cell whose `Item.Title` names it, a table cell, a toolbar. Then **you** own the `aria-label` /
  `aria-describedby` per the rules below.
- **Types come from the binding.** `Select` and `MultiSelect` take their value type from the bound
  model (a `string` model gives `@update:model-value` and `display-value` a `string`, so handlers are
  `(value: string)` with no `typeof` guard), and an options list is `SelectOptionItem[]` from
  `@aziontech/ui/select` (`import type { SelectOptionItem } from '@aziontech/ui/select'`, a line of its
  own next to the component import). A `Select` with `:options` still needs `<Select.Trigger />` and an
  empty `<Select.Content />`: without them it renders no control.
- **Focus goes through the component.** `Input`, `Textarea` and `PasswordInput` expose `focus()`: type
  the ref `ref<InstanceType<typeof Input> | null>(null)` and call `field.value?.focus()`, never
  `$el.querySelector`. After a failed submit, `focusFirstInvalid` finds the field for you
  ([Validation, submit and saving](submit.md)).

```vue create-page.vue
<!-- ✅ Preferred — the Field owns label + description + validation wiring -->
<Field required :invalid="!!errors.name">
  <Field.Label>Application name</Field.Label>
  <Input v-model="form.name" name="name" @update:model-value="errors.name = ''" />
  <Field.Description>Shown in the dashboard.</Field.Description>
  <Field.Error v-if="errors.name">{{ errors.name }}</Field.Error>
</Field>

<!-- ⚠️ Loose — only when no Field fits; now YOU wire the label + aria-describedby -->
<Field.Label for="app-name" required>Application name</Field.Label>
<Input
  id="app-name"
  v-model="form.name"
  required
  :invalid="!!errors.name"
  :aria-describedby="errors.name ? 'app-name-error' : undefined"
  @update:model-value="errors.name = ''"
/>
<FieldError v-if="errors.name" id="app-name-error">{{ errors.name }}</FieldError>
```

## Every control names itself

The one non-negotiable both layouts share: every control has a **programmatic accessible name**, its
error is **tied to it**, and related controls are **grouped**, so a screen reader announces the field,
its state, and the group it belongs to. The mechanics differ per approach, the contract does not:

- **A real label, never a placeholder.** A stacked field wires a real `<label for>` to the control
  `id`: a `Field.Label` inside a `Field` does it for you (a `Select` inside a `Field` gets the id on its
  trigger); a `Field.Label` set apart from its control takes `for` and its own `required`. A settings
  row uses its `title` as the field name and gives the control an `aria-label`. A placeholder is
  **never** the label: it disappears on input and is not a reliable accessible name. Never put a bare
  `Input` or `Textarea` next to a floating `<p>` "label".
- **Errors associated via `aria-describedby`.** The message carries an `id` and the control points
  `aria-describedby` at it, so it is announced when focus lands; `required` / `:invalid` set
  `aria-required` / `aria-invalid`: don't hand-roll them. Inside a `Field`, `Field.Description` /
  `Field.Error` register themselves and the control is described by them automatically; in a settings
  row the control and its `Field.Error` sit in a `Field` too, without a `Field.Label`.

### A Select outside a Field: label the trigger, not the wrapper

When you render a `Field.Label` apart from a `Select` (no enclosing `Field`), the focusable element is
the **trigger** (a `role="combobox"` `<button>`), and `Select`'s `$attrs` land on its outer wrapper
`<div>`, _not_ the button. So the `Field.Label`'s `for` and the `id` must go on **`<Select.Trigger>`**, and be
the same string. Pointing `<label for>` at the `<Select>` wrapper labels nothing. This holds in
**both** approaches.

```vue account-settings.vue
<!-- `required` is static; a failed submit sets `invalid` and shows a FieldError. -->
<Field.Label for="app-country" required>Country</Field.Label>
<Select
  v-model="form.country"
  placeholder="Select an option…"
  required
  :invalid="!!errors.country"
  :display-value="labelOf(countries)"
  @update:model-value="errors.country = ''"
>
  <Select.Trigger id="app-country" />
  <Select.Content>
    <Select.Item v-for="o in countries" :key="o.value" :value="o.value">{{ o.label }}</Select.Item>
  </Select.Content>
</Select>
```

## Fields separated (short focused forms)

This is for **short, focused, single-purpose** forms: a sign-in flow, a delete-confirmation dialog, a
short create or rename drawer, a single step in a wizard. A field is a **triad**: a visible label, the
control, and a description. `Field` renders the triad and wires it: the label's `for` matches the
control `id`, the description is linked via `aria-describedby`, `required` sets `aria-required`, and
`invalid` sets `aria-invalid`. Stack the fields in a single column (`Field.Group` gives the
`--spacing-lg` rhythm).

```vue create-page.vue
<script setup lang="ts">
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import { reactive } from 'vue'

  const form = reactive({ name: '' })
  const errors = reactive({ name: '' })
</script>

<template>
  <Field.Group>
    <!-- `required` is static; a failed submit sets `invalid` for an empty or a
         malformed value. `errors.name` holds the message ("" = valid). -->
    <Field
      required
      :invalid="!!errors.name"
    >
      <Field.Label for="app-name">Name</Field.Label>
      <Input
        id="app-name"
        v-model="form.name"
        name="name"
        placeholder="my-application"
        @update:model-value="errors.name = ''"
      />
      <Field.Description>A unique name for this application.</Field.Description>
      <Field.Error v-if="errors.name">{{ errors.name }}</Field.Error>
    </Field>
  </Field.Group>
</template>
```

`errors.name` holds the message (`''` = valid). `Field.Description` keeps the guidance while
`Field.Error` renders the message beside it.

Parts of the `Field` compound: `Field.Label`, `Field.Description`, `Field.Error`, `Field.Group`,
`Field.Set`, `Field.Legend`, `Field.Content`, `Field.Title`, `Field.Separator`.

### Required and optional

- **Mark the required fields, leave the optional ones plain.** `required` on the `Field` draws the `*`
  after the label; an optional field has no `required` and no marker. Do not write "(optional)" or
  "(required)" into the label text.
- **Screen readers hear "required" from the control, not from the `*`.** The `*` is `aria-hidden`. A
  text box, combobox, checkbox, switch or radio group carries `required` / `aria-required`; a control
  whose role cannot (the `DatePicker` and `DateRangePicker` trigger buttons, the `FileDropzone` and
  `TagEditor` groups) is described by the `Field`'s hidden "Required" text instead. Both come from the
  `Field`; you wire nothing.
- **Optional means "may be empty", not "anything goes".** A value that is filled in must still be valid.
  For a `PhoneInput`, read the `phone-change` payload: a required phone is valid when `complete` is true;
  an optional one when it is empty or complete (`!phone.digits || phone.complete`).

### One errors object for the whole form

The state of every field lives in **one place**: an `errors` object for the whole form, with one entry
per field (`''` = valid). Each `Field` reads its own entry for `:invalid` and its `Field.Error`. You never
set `invalid` on the control, the description or the label one by one: the `Field` passes it to all of
them (red border, red description, `aria-invalid`, the error tied through `aria-describedby`).

A form library gives you the same object: VeeValidate with a zod schema returns `errors` keyed by field
name, and `z.string().optional()` is the optional field. Keep the schema in the app; the `Field` only
shows the state it is given. The full example is the `Validation` example of `field` in the catalog.

## Groups: a real `<fieldset>` and `<legend>`

Each section is a **group of related controls**. Give it programmatic grouping with a native
`<fieldset>` and an `sr-only` `<legend>` (the visible section title: the `SettingsGroup` title or `Card title`
already names it, so it isn't drawn twice). A `<fieldset>` also disables its whole subtree in one
attribute, which is how you lock the scope on submit.

```vue account-settings.vue
<fieldset class="m-0 flex min-w-0 flex-col gap-(--spacing-lg) border-0 p-0" :disabled="submitting">
  <legend class="sr-only">Account settings</legend>
  <div>
    <!-- sections: Card + Item.List (Approach A) OR stacked Fields (Approach B) -->
  </div>
</fieldset>
```

- **`<legend>` is the fieldset's first child**, and `sr-only` when a visible title already shows it.
- **Wrap the sections in one `div` inside the `fieldset`.** A `SettingsGroup` inserted or removed by
  `v-if` as a direct child of a `fieldset`, in the same frame as a text change inside a container
  query, can lose its layout box in Chromium, and its fields vanish; the wrapper keeps them
  (`create/create-drawer` does this).
- **Related radios/checkboxes are their own group**: a set of checkboxes is a `<fieldset>` whose
  `<legend>` is the question; the choice cards are the options. A set of radios is one `RadioGroup`
  (a `radiogroup` named by `aria-label`, or by the `Field.Legend` of the `Field.Set` around it). `Field.Set` + `Field.Legend` render that
  native `<fieldset>` + `<legend>` without browser chrome.

## Native input hints: autofill, keyboards, paste

The browser, password managers and mobile keyboards read the `<input>`, so the hints must land
there. `Input` takes `type`, `autocomplete` and `spellcheck` on its `<input>`; `PasswordInput` takes
`autocomplete`.

| Field | `type` | `autocomplete` | `spellcheck` |
| --- | --- | --- | --- |
| Sign-in e-mail / username | `email` | `username` | `false` |
| Sign-up, contact or newsletter mail | `email` | `email` | `false` |
| Current password | — | `current-password` | — |
| New password (sign-up, reset) | — | `new-password` | — |
| One-time code | `text` | `one-time-code` | `false` |
| Slug, external ID, domain, token, code | `text` | `off` | `false` |
| Search, filter (not a credential) | `text` | `off` | — |

- **`Input`'s `type` is a keyboard and autofill hint for text.** A date, a phone number, a password or a
  one-time code is never an `Input` with a `type`, a mask or a format in its placeholder: each has its
  own control ([Controls by kind of value](controls.md)).
- Give every control a meaningful `name` next to `autocomplete`; autofill needs both.
- Azion UI hides every field **without** `autocomplete` from password managers (`data-1p-ignore` and the
  LastPass, Bitwarden and Dashlane equivalents), so 1Password never offers a sign-in on an account name
  or a search box. A login or contact field **must** set `autocomplete` to stay fillable;
  `type="email"` alone is not enough, so the e-mail of a profile or settings form stays hidden. A
  read-only field is always hidden.
- A page that edits saved values (a profile, account settings, anything with a `SaveBar`) is not a
  sign-in: its name, email and link fields set `autocomplete="off"`, so no password manager offers to
  sign in or overwrite them. Only a change-password card keeps `current-password` / `new-password`.
- **Never block paste**, not in passwords, not in one-time codes, not in confirmation fields.
- Do not block keystrokes in a numeric field: accept the input and validate on submit.
- Trim the value before validating: input methods and autofill add trailing spaces.
- A field that is not a credential never uses a reserved name (`password`, `email`) that makes a
  password manager offer itself.

## Read-only: a value the user cannot change

A value the user can see but must never edit (a client ID, an account ID, a generated key, a
creation date, an e-mail that only support can change) is **read-only**, not disabled:

```vue account-settings.vue
<Field readonly>
  <Field.Label>Client ID</Field.Label>
  <Input v-model="clientId" readonly monospace :spellcheck="false" />
  <Field.Description>Can't be changed. Quote it when opening a support ticket.</Field.Description>
</Field>
```

- `readonly` keeps the value in `var(--text-default)`, focusable and copyable. The `Input` stays the
  **same filled field** (surface, solid border) and only drops the hover border; never restyle it (dashed border, transparent fill) to make it look different.
- **A long value takes `Textarea readonly`**, which draws the same filled field as `Input` (a
  certificate, a generated policy, a description only an admin can change; `Textarea` example
  ReadOnly). Never a `<pre>` or a styled block in its place.
- Say **why** in the helper text (who owns the value, and how to change it if that is possible): the
  description, not the chrome, tells the user the value is fixed.
- **Code-like values take `monospace`**: a CLI command, an ID, a token, a hash, a path. A command the
  user copies is `readonly monospace` in an `InputGroupRoot` with a `CopyButton`
  (`Input` example ReadOnly). Prose values (names, e-mails, domains being typed) stay in the sans face.
  The same `monospace` prop is on `PasswordInput` (an API token or client secret, with
  `autocomplete="off"`) and on `Textarea` (a pasted zone file, certificate, JSON or list of IPs). Never
  hand-apply `text-label-code-sm` / `text-body-code-sm` to a field.
- Never fake read-only with a plain `<input>` or text styled to look like a field, and never leave a
  fixed value in an editable field "because the save ignores it".

## Disabled: a control that is temporarily unavailable

`disabled` is a submit lock or a dependency not met. It greys the value out and drops it from the tab
order. Never use it for a value that is permanently fixed. A `Field.Description` in a disabled `Field`
(it takes the disabled tone: a lock glyph, muted text) is an **optional** element whose only job is to
explain **why a field is disabled** and how to lift the lock, never validation. Two cases:

- **Submit lock: you don't need a helper, and you get none.** The `:disabled="submitting"` applied to
  every control during a save is transient (it clears in `finally`) and the Save button's `:loading`
  already says the form is busy. **Don't add a disabled-reason helper just because fields are locked
  mid-submit.** A `Field` that already has a guidance `Field.Description` keeps showing it (its tone
  flips to `disabled`, so the lock glyph joins it for the ~1s of the request); one with **no**
  description renders **no helper row at all**: the field writes no copy of its own, so nothing appears and
  disappears under the field mid-save. Do **not** invent a lock explanation for a lock that lasts a
  second.

- **Persistent disable: use the disabled helper when the reason isn't obvious.** When a field is
  disabled by a **dependency** (a plan tier, a toggle that must be on first, a mode that doesn't apply),
  the disabled `FieldDescription` is the right, optional tool, for example _"Enable HTTPS support to choose HTTPS
  ports."_ It gives the user the context to understand and lift the lock. In an **ItemGroup** that
  context usually already lives in `Item.Description` (e.g. a disabled "HTTPS Ports" row whose
  description reads _"Applies when the Application serves HTTPS traffic."_), so a separate disabled
  helper is redundant: add one only when it says something the description doesn't.

**A disabled field is never also `invalid`.** `disabled` wins the field's state (and the
`Field.Description` tone), so a locked field never shows the red invalid cue.
