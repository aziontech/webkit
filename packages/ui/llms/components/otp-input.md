---
title: "Otp Input"
description: "The field for a one-time code: the six digits an authenticator app shows, or a code sent by email or SMS."
import: "@aziontech/ui/otp-input"
structure: monolithic
stability: ga
url: https://design.azion.run/components/otp-input
md_url: https://design.azion.run/components/otp-input.md
json_url: https://design.azion.run/components/otp-input.json
---

# Otp Input

> The field for a one-time code: the six digits an authenticator app shows, or a code sent by email or SMS. It looks like a row of boxes, one character each, but it is **one real text input** laid over the boxes, so the browser's one-time-code autofill (`autocomplete="one-time-code"`), password managers, paste and screen readers all see a single field. Typing fills the next box (auto-advance), Backspace empties the last one, and a pasted code (`123 456`, `123-456`, with a line break) keeps only its valid characters and fills every box. When the last box fills it emits `complete`, so the screen can submit without a button press. It replaces six hand-wired text inputs with focus moves between them; the `account/account-mfa-settings` block uses it to set up and confirm an authenticator.

- Import: `import OtpInput from '@aziontech/ui/otp-input'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [otp-input.json](otp-input.json)

## Usage

```vue
<script setup>
  import { ref } from 'vue'
  import Field from '@aziontech/ui/field'
  import OtpInput from '@aziontech/ui/otp-input'

  const code = ref('')
</script>

<template>
  <Field>
    <Field.Label>Authentication code</Field.Label>
    <OtpInput
      v-model="code"
      @complete="(value) => console.log(value)"
    />
    <Field.Description>The 6-digit code from your authenticator app.</Field.Description>
  </Field>
</template>
```

## When to use

- Multi-factor authentication: set-up confirmation and sign-in challenge.
- Verifying an email address or a phone number with a short code.
- Any short, fixed-length code the user copies from somewhere else.

## When not to use

- A password or a secret of free length: use `PasswordInput`.
- A long token or API key: use `Input` with a copy affordance.
- A number with a range: use `NumberInput`.

## Do

- Label it with what the code is and where it comes from: `Authentication code`, and a description `The 6-digit code from your authenticator app.`
- Submit on `complete` only when the code is the last thing to fill; keep a Verify button for keyboard users and for a failed attempt.
- After a rejected code, mark it `invalid`, clear it, and keep focus in it.
- Use `group="3"` for codes people read aloud or copy from a phone; it draws a separator between groups and does not change the value.

## Related

- [field](field.md): wrap it in a `Field` for the label, the description and the error; the label names the input.
- [password-input](password-input.md): the other credential input of the auth screens.
- [input](input.md): the plain text field it shares tokens with.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `length` | `number` | `6` | How many characters the code has; one box each. |
| `mode` | `'numeric' \| 'alphanumeric'` | `'numeric'` | `numeric` keeps digits and opens the number keypad; `alphanumeric` keeps letters and digits, upper case. |
| `group` | `number` | `0` | Draw a separator after every `group` boxes (`3` gives `123 – 456`). `0` draws none. |
| `disabled` | `boolean` | `false` | Disables the field while a code is being checked. |
| `invalid` | `boolean` | `false` | Danger borders on every box and `aria-invalid`; set after a rejected code. |
| `required` | `boolean` | `false` | Native `required` and `aria-required`. |
| `autofocus` | `boolean` | `false` | Focus the field on mount, for a screen whose only task is the code. |

Two-way values (`v-model`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `complete` | `string` |  |

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model` | `string` | `''` | `update:modelValue` | The code typed so far, via `defineModel`, already filtered by `mode` and cut to `length`. |

## States

- `data-state` on each box: `empty` | `filled`; `data-active` on the box the next character goes to while the field has focus (the last box when the code is full).
- `data-invalid`, `data-disabled` on the root.
- Separators render between groups when `group` > 0.

## Accessibility

- One `input` carries the value, the name (from the `Field` label, an `aria-label`, or the catalog's `One-time code` when nothing else names it), `aria-describedby` from the `Field`, `aria-invalid`, `aria-required`, `autocomplete="one-time-code"`, `inputmode` (`numeric` or `text`) and `enterkeyhint="done"`. The boxes and separators are `aria-hidden`; a screen reader reads the input's value as typed. The input has no `maxlength`: a code that arrives as an `input` event rather than a paste (drag and drop, an Android keyboard's clipboard suggestion, a password manager) would be cut before its separators are removed, so the component keeps the first `length` valid characters itself.
- Keyboard: type to fill, Backspace to clear the last character, Tab leaves the field in one stop; the caret stays at the end, so Arrow and Home keys do not move it into the middle of the code.
- Focus: the active box takes the focus ring; the whole field takes one focus stop.

## Right-to-left

- Layout: the row is `dir="ltr"`: a code reads left to right in every locale, like a phone number, so the first character stays on the left under `dir="rtl"`.
- Icons: none.
- Keyboard: unchanged.
- User data: the value is ASCII letters and digits.

## Responsive

- Container queries: none.
- Fluid: the field fills its container's width, like `Input`; the boxes are 40 px tall with an 8 px gap and share the width equally, never narrower than 24 px, so eight boxes plus a separator fit in 320 px (checked in `apps/visual`, `geometry otp input grouped`).
- Touch: the whole row is the input's hit area.
- Reflow: no horizontal scroll at 320 px for `length` up to 8 with a separator.
- Touch: on coarse pointers (`pointer-coarse:`) the hidden native input carries 16 px text (`text-body-md`), so iOS Safari does not zoom the page when the row takes focus; the boxes look the same.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `otpInput.label` | `One-time code` | `aria-label` (attrs) |

- Characters are not localized: digits stay ASCII so the code matches what the app shows.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it for the 6-digit code of an authenticator app, in a `Field`. People type, paste or autofill it; `complete` fires when the last box fills, and the status line says the code is being verified without repeating it.

File: `examples/otp-input/default.vue`

### Types

#### Alphanumeric

Use `mode="alphanumeric"` for a code with letters, such as an 8-character recovery code. It keeps letters and digits in upper case; `length` sets the number of boxes and `group` splits them in two.

File: `examples/otp-input/alphanumeric.vue`

### States

#### Invalid

Use it after a rejected code: the `Field` is `invalid`, so every box draws a danger border, the field carries `aria-invalid`, and the reason in the `Field.Error` is read as its description.

File: `examples/otp-input/invalid.vue`

#### Disabled

Use `disabled` while the code is checked, so nobody edits it mid-check.

File: `examples/otp-input/disabled.vue`

### Layout

#### Groups

Use `group` to make a code easier to read: `group="3"` draws a separator every 3 boxes without changing the value. The 8-character recovery code in Alphanumeric uses `group="4"`.

File: `examples/otp-input/groups.vue`
