---
name: password-input
category: input
structure: monolithic
status: implemented
spec_version: 13
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=3714-10788&m=dev
  node_id: 3714:10788
checksum: 5262732c43d6038bd6f9a3b0e1779bfbe69dd63b2a2e39e03b121874a306968c
created: 2026-06-16
last_updated: 2026-12-30
---

# PasswordInput — Component Spec

## Purpose

Single-line password input for forms. Renders a bordered field with a built-in visibility toggle button on the trailing edge that flips the native `type` between `password` and `text`. Shares the visual language of `Input` (same heights, borders, focus ring, disabled treatment). The component is the field only: labels, helper text, and strength meters live in the wrapping form-field layer.

The visibility toggle is the 28 px (`small`) `IconButton` and the trailing padding is `var(--spacing-xs)`, as the password field frame (`2027:3212`) draws them. The border is the shared 1 px of every box (`--border-width-default`).

## When to use

- A bare password field whose label and errors are laid out separately (an inline re-authentication prompt, a custom form row).
- Any secret the user may need to check while typing (passwords, tokens); the built-in toggle reveals it as plain text.

## When NOT to use

- A password field with a label, helper or error text, or a requirements row: wrap it in a `field` (with `password-requirements` for the rules row).
- The value is not secret: use `input`.

## Related

- `field`: wraps this input with its label and description; it hands the input its id, `aria-describedby` and state.
- `password-requirements`: the live checklist of password rules rendered under this input.
- `input`: plain-text field with the same borders, focus ring, and disabled treatment.
- `input`: plain single-line text input.

## Best practices

- Set `autocomplete="new-password"` on sign-up and password-change forms; keep the default `current-password` on login.
- Leave `toggleable` on; turn it off only when you need the `trailing` slot, which is ignored while the toggle is shown.
- Match `size` to the controls beside it: the default `large` (40px) sits with `size="large"` fields in a form; `medium` (32px) sits with `size="medium"` inputs in a dense row, such as a value cell of an `AttributeEditor`.
- Give it an accessible name: a `label` whose `for` matches an `id` passed to the input, or `aria-label`.
- Set `monospace` on a secret that is code-like: an API token, a client secret, a signing key. Pair it with `autocomplete="off"`, so a revealed token reads character by character (`0`/`O`, `l`/`1`).
- Do not set `monospace` on a person's own password: they typed it and never read it back character by character.

## Usage

```vue
<script setup>
  import PasswordInput from '@aziontech/ui/password-input'
  import { ref } from 'vue'

  const password = ref('')
</script>

<template>
  <PasswordInput
    v-model="password"
    placeholder="Enter your password"
    autocomplete="current-password"
  />
</template>
```

## Props

| Prop           | Type                                            | Default              | Required | JSDoc                                                                                                                                                                                                |
| -------------- | ----------------------------------------------- | -------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `placeholder`  | `string`                                        | `''`                 | false    | Placeholder shown when the field is empty.                                                                                                                                                           |
| `maxLength`    | `number \| undefined`                           | `undefined`          | false    | Native `maxlength` — maximum number of characters allowed.                                                                                                                                           |
| `disabled`     | `boolean`                                       | `false`              | false    | Disables interaction and applies disabled tokens. The toggle button inherits the disabled state.                                                                                                     |
| `readonly`     | `boolean`                                       | `false`              | false    | Marks the field read-only; value is visible but not editable. Toggle button stays operable.                                                                                                          |
| `required`     | `boolean`                                       | `false`              | false    | Marks the field as required; sets native `required` and `aria-required`. Visual indicator (asterisk) is owned by the wrapping form-field, not by this component.                                     |
| `invalid`      | `boolean`                                       | `false`              | false    | Applies the invalid border + ring tokens and sets `aria-invalid`.                                                                                                                                    |
| `toggleable`   | `boolean`                                       | `true`               | false    | When true, renders the visibility toggle button on the trailing edge of the field. When false, the field behaves as a plain password input with no toggle and the `trailing` slot becomes available. |
| `autocomplete` | `'current-password' \| 'new-password' \| 'off'` | `'current-password'` | false    | Native `autocomplete` hint for password managers. Use `new-password` for sign-up and password-change flows.                                                                                          |
| `monospace`    | `boolean`                                       | `false`              | false    | Sets the value and placeholder in the monospace code face (`.text-field-code`) for API tokens, client secrets and keys (`data-monospace`). Same prop as on `Input`.                               |
| `size`         | `'medium' \| 'large'`                           | `'large'`            | false    | Size token; affects height only (`data-size`): `medium` 32px, `large` 40px. Same heights as `Input`; there is no `small`, because the 28px visibility toggle needs the 32px row.                     |

## v-model

| Model     | Type     | Default | Emits               | Notes                                                                     |
| --------- | -------- | ------- | ------------------- | ------------------------------------------------------------------------- |
| `v-model` | `string` | `''`    | `update:modelValue` | The field value via `defineModel`; updates on every native `input` event. |

## Events

_none_

## Slots

| Slot       | Scope | Notes                                                                                                                                                                              |
| ---------- | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `leading`  | —     | Leading adornment at the inline start of the field. Hidden from assistive tech (`aria-hidden="true"`). Same name as on `input` and `number-input`.                                 |
| `trailing` | —     | Trailing adornment at the inline end. **Only honored when `toggleable=false`** — the visibility toggle sits there when enabled. Hidden from assistive tech (`aria-hidden="true"`). |

## Exposed

| Method    | Notes                                                                                                                                                                                                                                                                        |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `focus()` | Moves focus to the native `<input>`. For a host that focuses the field from script (a rename that opens with the name field focused): `const field = ref<InstanceType<typeof PasswordInput> \| null>(null)` on `<PasswordInput ref="field" />`, then `field.value?.focus()`. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `filled`, `disabled`, `readonly`, `invalid`
- Height follows `size` (`data-size`): 40px `large` (default), 32px `medium`
- `data-disabled` mirrors the `disabled` prop
- `data-invalid` mirrors the `invalid` prop
- `data-readonly` mirrors the `readonly` prop (no hover border, default cursor, as on `Input`)
- The frame, its states, adornments and touch target are the private frame `Input` renders
- `data-required` mirrors the `required` prop; it draws no border of its own: the Required marker on the wrapping `Field.Label` says a field is required, and a missing value is shown as `invalid` after a failed submit
- `data-leading` mirrors `$slots.leading` presence
- `data-trailing` mirrors `$slots.trailing` presence (only relevant when `toggleable=false`)
- `data-toggleable` mirrors the `toggleable` prop
- The native field carries `autocapitalize="none"`, `autocorrect="off"` and `spellcheck="false"`, so a phone does not change a revealed password and a spell checker does not read it; a passed attribute wins
- `data-monospace` mirrors the `monospace` prop: the value (masked or revealed) and the placeholder render in `.text-field-code` instead of `.text-field`.
- `data-revealed` on the root mirrors the internal visibility state (`true` when the password is revealed as plain text)
- `filled` is detected via the native `:not(:placeholder-shown)` selector: no JS state
- Inside an `InputGroup` (a direct child of `[data-slot=input-group]`) the frame drops its own border, so the group draws the one outline and the seam to the next child (a `CopyButton`, an addon)

## Motion & Animations

| Trigger                             | Animation / Transition                                             | Token  | Reduced-motion fallback         |
| ----------------------------------- | ------------------------------------------------------------------ | ------ | ------------------------------- |
| state change (border/ring/bg)       | `transition-colors duration-moderate-01 ease-productive-entrance`  | inline | `motion-reduce:transition-none` |
| toggle icon swap (visible ↔ hidden) | `transition-opacity duration-moderate-01 ease-productive-entrance` | inline | `motion-reduce:transition-none` |

## Tokens

| Region                               | Token (TOKENS.md)                                                       |
| ------------------------------------ | ----------------------------------------------------------------------- |
| typography                           | `.text-field`                                                           |
| typography (`monospace`)             | `.text-field-code`                                                      |
| surface                              | `var(--bg-surface)`                                                     |
| surface (disabled)                   | `var(--bg-disabled)`                                                    |
| text                                 | `var(--text-default)`                                                   |
| text (placeholder/muted)             | `var(--text-muted)`                                                     |
| text (disabled)                      | `var(--text-disabled)`                                                  |
| border (default)                     | `var(--border-input)`                                                   |
| border (hover)                       | `var(--border-strong)`                                                  |
| border (invalid)                     | `var(--danger-border)`                                                  |
| ring (focus)                         | `var(--ring-color)`                                                     |
| spacing (inline start)               | `var(--spacing-sm)`                                                     |
| spacing (inline end)                 | `var(--spacing-xs)`                                                     |
| spacing (gap between icon and input) | `var(--spacing-xs)`                                                     |
| shape                                | `var(--shape-control)`                                                  |
| visibility toggle                    | `IconButton` `variant="ghost"` `size="small"` (28 px — `var(--size-7)`) |

## Theme gaps

_none_

## Accessibility (WCAG 2.2 AA)

- Visible focus: the field ring of `Input` (a 2px ring in `--ring-color`, 2px offset on `var(--input-ring-offset, var(--bg-canvas))`), applied via `focus-within` on the field wrapper so the ring covers the whole control including icon slots and the visibility toggle.
- Keyboard map: `Tab` focuses the input, then the visibility toggle button (when `toggleable=true`); `Enter` / `Space` on the toggle flips visibility; standard text-editing keys apply to the input.
- Direction: the `<input>` sets `dir="auto"` once it holds a value, so a value typed in another script keeps its own direction inside right-to-left UI. An empty field sets no `dir`: it follows the page direction, so its placeholder sits at the inline start. A `dir` attribute overrides it.
- ARIA: the visibility toggle is a `<button type="button">` whose `aria-label` switches between "Show password" and "Hide password" (the action it takes next); it carries no `aria-pressed`, since a toggle whose name changes must not also report a pressed state (WAI-ARIA button pattern); `aria-invalid` is bound to the `invalid` prop; `aria-required` to the `required` prop; decorative icon slots and the eye glyph are `aria-hidden="true"`.
- Contrast ≥4.5:1 (text) / ≥3:1 (icons), including disabled state.
- `motion-reduce:transition-none` on every transition-bearing class.
- Touch target: the input fills the field's height (40 px `large`, 32 px `medium`); `Input`'s touch target extends it to 44 px on a coarse pointer, and a press on the frame focuses the input. The visibility toggle is the 28×28 px `small` `IconButton` the Figma frame specifies: above WCAG 2.2 SC 2.5.8 Target Size (Minimum) at 24×24 px, and centred in the row so the practical vertical reach is the full field height. It is below the 44×44 px of SC 2.5.5 (AAA), which this AA-scoped spec does not claim.
- The toggle button never submits the surrounding form (`type="button"`).

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`. The padding sits on the frame, never on the `dir="auto"` input, so a masked value keeps its inline start padding on a right-to-left page.
- Icons: the visibility toggle does not mirror.
- Keyboard: no horizontal arrow-key logic.
- User data: the `<input>` sets `dir="auto"` while it holds a value; a `dir` attribute overrides it.

## Responsive

- Touch: `text-field` (`text-field-code` in the code face) draws the text at 12 px on a mouse and 16 px on a coarse pointer, at every `size`, so iOS Safari does not zoom the page when the field takes focus and a typed field reads like the picked fields beside it.

## Examples

- Default
- IconLeading: justification: documents the `leading` slot, which is the only icon slot honored when `toggleable=true`.
- Filled: justification: pre-populated `modelValue` shows the filled visual state and the masked rendering; not visible from the Default example.
- Invalid: justification: documents the `invalid` visual treatment, which is a top-level prop with distinct token bindings.
- MaxLength: justification: documents `maxLength` as a hard character cap; behavior is invisible from props alone and only observable while typing.
- Monospace: justification: the code face is only visible once the value is revealed; shows an API token field (`monospace`, `autocomplete="off"`, a `key` icon in `leading`) in an `InputGroup` with a `CopyButton` joined at its end, whose toggle reveals the token.
- WithRequirements: justification: the new-password pattern, `PasswordRequirements` under the field in the same `Field`, checked live as the value is typed.
- Sizes: justification: per `size`; a `medium` field beside a `medium` `Input` in one row, and the default `large`.
- Disabled
- WithoutToggle: justification: documents `toggleable=false`, the plain password field with no toggle that frees the `trailing` slot; the built-in toggle (`toggleable=true`, the default) is the defining feature of this component vs `Input` and shows in Default.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
