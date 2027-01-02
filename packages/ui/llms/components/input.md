---
title: Input
description: "Single-line text input for forms and inline editing."
import: "@aziontech/ui/input"
structure: monolithic
stability: ga
url: https://design.azion.run/components/input
md_url: https://design.azion.run/components/input.md
json_url: https://design.azion.run/components/input.json
---

# Input

> Single-line text input for forms and inline editing. Renders a bordered field with optional leading/trailing icon slots. Visual states (hover, focus, filled) are driven by native CSS pseudo-classes, not props. The component is the field only: labels, helper text, and error messages live in the wrapping form-field layer.

- Import: `import Input from '@aziontech/ui/input'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [input.json](input.json)

## Usage

```vue
<script setup>
  import Input from '@aziontech/ui/input'
  import { ref } from 'vue'

  const domain = ref('')
</script>

<template>
  <Input
    v-model="domain"
    placeholder="example.com"
    size="medium"
    aria-label="Domain"
  >
    <template #leading>
      <i class="az az-globe" />
    </template>
  </Input>
</template>
```

## When to use

- Capture a single line of free-form text (names, titles, search terms).
- Use Input with a search icon to filter a list in place; to open the ⌘K palette use SearchTrigger.

## When not to use

- The value spans multiple lines: use `textarea`.
- The value is strictly numeric: use `number-input`.
- The user must choose from a fixed set: use `select` / `multi-select`.

## Do

- Wrap it in `Field` when you need a label, helper text, or validation message.
- Set an appropriate `type`/`inputmode` for the content (email, url, …).
- Set `monospace` on a field whose value is code-like: a CLI command, an ID, a token, a hash, a path. Pair it with `:spellcheck="false"`.
- A read-only command or ID the user copies: `readonly` + `monospace` inside an `InputGroup` with a `CopyButton`, and a description saying why it cannot change.
- Do not set `monospace` on prose values (names, titles, e-mails, domains typed by the user).
- Do not restyle a read-only field (dashed border, transparent fill): it is the same filled field, made non-editable; the reason belongs in the field's description.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `type` values: `number` → `number`.
- Slot `#prefix` is now `#leading`.
- Slot `#suffix` is now `#trailing`.

## Related

- [textarea](textarea.md): multi-line free text.
- [number-input](number-input.md): numeric input with stepper semantics.
- [field](field.md): wraps this input with label, description and error; the input reads its id, `aria-describedby` and state from it.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `placeholder` | `string` | `''` | Placeholder shown when the field is empty. |
| `type` | `'text' \| 'email' \| 'url'` | `'text'` | Native input type. Restricted to single-line text variants the field treats identically (`url` brings the phone keyboard with `/` and `.com` for an endpoint or a webhook address); a number is `number-input`, a secret `password-input`, a phone `phone-input`, a date `date-picker`. |
| `maxLength` | `number \| undefined` | `undefined` | Native `maxlength` — maximum number of characters allowed. |
| `autocomplete` | `string \| undefined` | `undefined` | Native `autocomplete` token on the `<input>` (e.g. `email`, `username`, `off`). Omitted when unset. |
| `spellcheck` | `boolean \| undefined` | `undefined` | Native `spellcheck` on the `<input>`. Set `false` for slugs, IDs and domains; `false` also sets `autocapitalize="none"` and `autocorrect="off"`, so a phone does not capitalize a case-sensitive key (a passed attribute wins). Omitted when unset: the default is an explicit `undefined`, because Vue would otherwise cast an absent boolean to `false` and render `spellcheck="false"` on every field. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Size token; affects height only — padding and typography are constant. Heights: small=28px, medium=32px, large=40px. |
| `disabled` | `boolean` | `false` | Disables interaction and applies disabled tokens. |
| `readonly` | `boolean` | `false` | Marks the field read-only: value is visible, focusable and copyable but not editable. Keeps the filled field (surface and solid border) with no hover border and a default cursor (`data-readonly`); distinct from the disabled field. |
| `required` | `boolean` | `false` | Marks the field as required; sets native `required` and `aria-required`. Visual indicator (asterisk) is owned by the wrapping form-field, not by this component. |
| `invalid` | `boolean` | `false` | Applies the invalid border + ring tokens and sets `aria-invalid`. |
| `monospace` | `boolean` | `false` | Sets the value and placeholder in the monospace code face (`.text-field-code`) for CLI commands, IDs, tokens and hashes (`data-monospace`). |

Two-way values (`v-model`) are in [v-model](#v-model).

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `leading` |  | Hidden from assistive tech (`aria-hidden="true"`). Logical: it sits on the right under `dir="rtl"`. |
| `trailing` |  | Hidden from assistive tech (`aria-hidden="true"`). |

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model` | `string` | `''` | `update:modelValue` | The field value via `defineModel`; updates on every native `input` event. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `filled`, `disabled`, `readonly`, `invalid`
- Password managers: the `<input>` carries `data-1p-ignore`, `data-lpignore`, `data-bwignore` and `data-form-type="other"` unless it is a credential or identity field, `autocomplete` set to any token but `off`. `type="email"` alone does not count: a profile or settings address is not a sign-in, so a login or contact field states `autocomplete` (`username`, `email`). A read-only field always carries them. This keeps 1Password, LastPass, Bitwarden and Dashlane from offering a sign-in on ordinary fields (names, IDs, searches) while login fields stay fillable. A consumer attr (e.g. `data-1p-ignore="false"`) wins.
- `data-monospace` mirrors the `monospace` prop: the value and the placeholder render in `.text-field-code` instead of `.text-field`.
- `data-slot="input"` marks the root, so an `InputGroup` that holds the field drops its border and radius and the group's own frame is the only line around it
- `data-size` mirrors the `size` prop
- `data-disabled` mirrors the `disabled` prop: the value, the placeholder and the leading and trailing adornments take `var(--text-disabled)`
- `data-invalid` mirrors the `invalid` prop
- `data-required` mirrors the `required` prop; it draws no border of its own: the Required marker on the wrapping `Field.Label` says a field is required, and a missing value is shown as `invalid` after a failed submit
- `data-leading` / `data-trailing` mirror slot presence (driven by `$slots.leading` / `$slots.trailing`), read at render time: an icon slot passed behind a `v-if` adds or removes its icon box when the condition changes, never leaving an empty box behind
- `filled` is detected via the native `:not(:placeholder-shown)` selector: no JS state

## Accessibility

- Keyboard map: `Tab` focuses the input; standard text-editing keys apply.
- Direction: the `<input>` sets `dir="auto"` once it holds a value, so a value typed in another script keeps its own direction inside right-to-left UI. An empty field sets no `dir`: it follows the page direction, so its placeholder sits at the inline start. A `dir` attribute overrides it.
- ARIA: `aria-invalid` is bound to the `invalid` prop; `aria-required` to the `required` prop; icon slots are `aria-hidden="true"` (decorative).

## Right-to-left

- Icons: the icon slots are the consumer's; a directional glyph there is mirrored under `dir="rtl"` by the stylesheet, and Input adds no mirror class of its own.
- User data: the `<input>` sets `dir="auto"` while it holds a value; a `dir` attribute overrides it.

## Responsive

- Touch: `text-field` (`text-field-code` in the code face) draws the text at 12 px on a mouse and 16 px on a coarse pointer, at every `size`, so iOS Safari does not zoom the page when the field takes focus and a typed field reads like the picked fields beside it.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it for a single line of free text, such as a name: an empty `type="text"` input at `medium` size, labelled by its `Field`.

File: `examples/input/default.vue`

### Types

#### Email

Use it for an email address. Native `type="email"` brings the email keyboard on a phone. **Submit** validates: the field turns invalid with a `Field.Error`, cleared on the next keystroke.

File: `examples/input/email.vue`

#### URL

Use it for an endpoint or a webhook address. Native `type="url"` brings the phone keyboard with `/` and `.com`; it looks the same as `text`.

File: `examples/input/url.vue`

### Sizes

#### Sizes

The whole scale stacked: `small` (28px) for dense rows, `medium` (32px, the default) for forms, `large` (40px) beside large buttons. Size sets the height only.

File: `examples/input/sizes.vue`

### States

#### Filled

Use it to show a field that already holds a value, such as an edit form. The filled look is driven by `:not(:placeholder-shown)`, with no prop.

File: `examples/input/filled.vue`

#### Required

Use it for a value the form cannot be sent without. `required` on the `Field` shows the Required marker on the label and sets `required` and `aria-required` on the input; the border stays neutral, since only `invalid` paints the danger border.

File: `examples/input/required.vue`

#### Invalid

Use it when a value fails validation: danger border, `aria-invalid`, and a `Field.Error` that says how to fix it.

File: `examples/input/invalid.vue`

#### Disabled

Use it for a field that cannot be changed now. The input is not focusable and takes the disabled tokens.

File: `examples/input/disabled.vue`

#### Readonly

Use it for a value a person reads or copies but cannot edit. Read-only fields keep the filled look and drop the hover border. `monospace` sets code-like values (an ID, a CLI command beside a `CopyButton`) in the code face.

File: `examples/input/readonly.vue`

### Icons

#### With leading icon

Use the `leading` slot for an icon that names what the field holds, such as a globe for a domain. The icon is hidden from assistive tech and sits at the inline start.

File: `examples/input/with-leading-icon.vue`

#### With trailing icon

Use the `trailing` slot for an icon at the inline end, such as search. Both slots can be used at once.

File: `examples/input/with-trailing-icon.vue`

### Behavior

#### Max length

Use it when a value has a hard character cap: a cap of 10 via native `maxlength`; the rule stays visible in `Field.Description`.

File: `examples/input/max-length.vue`
