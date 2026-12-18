# Password Input

> Single-line password input for forms. Renders a bordered field with a built-in visibility toggle button on the trailing edge that flips the native `type` between `password` and `text`. Shares the visual language of `Input` (same heights, borders, focus ring, disabled treatment). The component is the field only: labels, helper text, and strength meters live in the wrapping form-field layer. Aligned with Figma frame `3714:10788` (Azion UI / PasswordInput). The token mapping was originally inferred from the `input` sibling because the Figma MCP was unreachable during spec authoring; it has since been **reconciled against the frame** as rendered inside the password field frame (`2027:3212`), which corrected the trailing padding to `var(--spacing-xs)` and the visibility toggle to the 28 px (`small`) `IconButton`. One frame value is deliberately not adopted: the border width stays at the shared 1 px rather than the frame's `var(--border-width-default)` (0.8 px), because this component's contract is to share `Input`'s borders and `Input` is still on 1 px, moving one without the other would break that stated invariant. Adopting it is a coordinated follow-up across every bordered input.

- Import: `import PasswordInput from '@aziontech/ui/password-input'`
- Category: input · Surface: app · Structure: monolithic
- API as JSON: [password-input.json](password-input.json)

## When to use

- A bare password field whose label and errors are laid out separately (an inline re-authentication prompt, a custom form row).
- Any secret the user may need to check while typing (passwords, tokens); the built-in toggle reveals it as plain text.

## Do

- Set `autocomplete="new-password"` on sign-up and password-change forms; keep the default `current-password` on login.
- Leave `toggleable` on; turn it off only when you need the `trailing` slot, which is ignored while the toggle is shown.
- Match `size` to the controls beside it: the default `large` (40px) sits with `size="large"` fields in a form; `medium` (32px) sits with `size="medium"` inputs in a dense row, such as a value cell of an `AttributeEditor`.
- Give it an accessible name: a `label` whose `for` matches an `id` passed to the input, or `aria-label`.
- Set `monospace` on a secret that is code-like: an API token, a client secret, a signing key. Pair it with `autocomplete="off"` and `:spellcheck="false"`, so a revealed token reads character by character (`0`/`O`, `l`/`1`).
- Do not set `monospace` on a person's own password: they typed it and never read it back character by character.

## Don’t

- A password field with a label, helper or error text, or a requirements row: wrap it in a `field` (with `password-requirements` for the rules row).
- The value is not secret: use `input`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [field](field.md): wraps this input with its label and description; it hands the input its id, `aria-describedby` and state.
- [password-requirements](password-requirements.md): the live checklist of password rules rendered under this input.
- [input](input.md): plain-text field with the same borders, focus ring, and disabled treatment.
- [input](input.md): plain single-line text input.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `placeholder` | `string` | `''` | false | Placeholder shown when the field is empty. |
| `maxLength` | `number \| undefined` | `undefined` | false | Native `maxlength` — maximum number of characters allowed. |
| `disabled` | `boolean` | `false` | false | Disables interaction and applies disabled tokens. The toggle button inherits the disabled state. |
| `readonly` | `boolean` | `false` | false | Marks the field read-only; value is visible but not editable. Toggle button stays operable. |
| `required` | `boolean` | `false` | false | Marks the field as required; sets native `required` and `aria-required`. Visual indicator (asterisk) is owned by the wrapping form-field, not by this component. |
| `invalid` | `boolean` | `false` | false | Applies the invalid border + ring tokens and sets `aria-invalid`. |
| `toggleable` | `boolean` | `true` | false | When true, renders the visibility toggle button on the trailing edge of the field. When false, the field behaves as a plain password input with no toggle and the `trailing` slot becomes available. |
| `autocomplete` | `'current-password' \| 'new-password' \| 'off'` | `'current-password'` | false | Native `autocomplete` hint for password managers. Use `new-password` for sign-up and password-change flows. |
| `monospace` | `boolean` | `false` | false | Sets the value and placeholder in the monospace code face (`.text-label-code-sm`) for API tokens, client secrets and keys (`data-monospace`). Same prop as on `Input`. |
| `size` | `'medium' \| 'large'` | `'large'` | false | Size token; affects height only (`data-size`): `medium` 32px, `large` 40px. Same heights as `Input`; there is no `small`, because the 28px visibility toggle needs the 32px row. |
| `modelValue` | `string` | `''` | false | Two-way value (`v-model`). |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `leading` | — | Leading adornment at the inline start of the field. Hidden from assistive tech (`aria-hidden="true"`). Same name as on `input` and `number-input`. |
| `trailing` | — | Trailing adornment at the inline end. **Only honored when `toggleable=false`** — the visibility toggle sits there when enabled. Hidden from assistive tech (`aria-hidden="true"`). |

## v-model

| Model     | Type     | Default | Emits               | Notes                                                                     |
| --------- | -------- | ------- | ------------------- | ------------------------------------------------------------------------- |
| `v-model` | `string` | `''`    | `update:modelValue` | The field value via `defineModel`; updates on every native `input` event. |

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
- `data-monospace` mirrors the `monospace` prop: the value (masked or revealed) and the placeholder render in `.text-label-code-sm` instead of `.text-label-sm`.
- `data-revealed` on the root mirrors the internal visibility state (`true` when the password is revealed as plain text)
- `filled` is detected via the native `:not(:placeholder-shown)` selector: no JS state
- Inside an `InputGroup` (a direct child of `[data-slot=input-group]`) the frame drops its own border, so the group draws the one outline and the seam to the next child (a `CopyButton`, an addon)

## Accessibility

- Visible focus: `focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-offset-2` on `var(--input-ring-offset, var(--bg-canvas))`, applied via `focus-within` on the field wrapper so the ring covers the whole control including icon slots and the visibility toggle.
- Keyboard map: `Tab` focuses the input, then the visibility toggle button (when `toggleable=true`); `Enter` / `Space` on the toggle flips visibility; standard text-editing keys apply to the input.
- Direction: the `<input>` renders `dir="auto"` so a value typed in another script keeps its own direction inside right-to-left UI; a `dir` attribute overrides it.
- ARIA: the visibility toggle is a `<button type="button">` whose `aria-label` switches between "Show password" and "Hide password" (the action it takes next); it carries no `aria-pressed`, since a toggle whose name changes must not also report a pressed state (WAI-ARIA button pattern); `aria-invalid` is bound to the `invalid` prop; `aria-required` to the `required` prop; decorative icon slots and the eye glyph are `aria-hidden="true"`.
- Contrast ≥4.5:1 (text) / ≥3:1 (icons), including disabled state.
- `motion-reduce:transition-none` on every transition-bearing class.
- Touch target: the input fills the field's height (40 px `large`, 32 px `medium`); `Input`'s touch target extends it to 44 px on a coarse pointer, and a press on the frame focuses the input. The visibility toggle is the 28×28 px `small` `IconButton` the Figma frame specifies: above WCAG 2.2 SC 2.5.8 Target Size (Minimum) at 24×24 px, and centred in the row so the practical vertical reach is the full field height. It is below the 44×44 px of SC 2.5.5 (AAA), which this AA-scoped spec does not claim.
- The toggle button never submits the surrounding form (`type="button"`).

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`. The padding sits on the frame, never on the `dir="auto"` input, so a masked value keeps its inline start padding on a right-to-left page.
- Icons: the visibility toggle does not mirror.
- Keyboard: no horizontal arrow-key logic.
- User data: the `<input>` renders `dir="auto"`; a `dir` attribute overrides it.

## Responsive

- Touch: on coarse pointers (`pointer-coarse:`) the typed text steps up to 16 px (`text-body-md`; `text-label-code-lg` in the code face), so iOS Safari does not zoom the page when the field takes focus; fine pointers keep the dense size.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it for the password of a sign-in form. It starts empty, with the visibility toggle on the trailing edge (`toggleable` is `true` by default).

File: `examples/password-input/default.vue`

### Sizes

#### Sizes

Use `size="medium"` (32px) beside a medium `Input` in one row, such as a header name and its secret value, and the default `large` (40px) in a form `Field`. There is no `small`: the 28px visibility toggle needs the 32px row.

File: `examples/password-input/sizes.vue`

### States

#### Filled

Use it for a form that opens with a saved password. A pre-populated `v-model` shows the filled visual state and the masked rendering (driven by `:not(:placeholder-shown)`).

File: `examples/password-input/filled.vue`

#### Invalid

Use it inside an invalid `Field` when the password breaks a rule. It shows the danger border, `aria-invalid` and a `Field.Error` with the rule.

File: `examples/password-input/invalid.vue`

#### Disabled

Use `disabled` when the password cannot change right now. The visibility toggle inherits the disabled state.

File: `examples/password-input/disabled.vue`

### Icons

#### Icon leading

Use the `leading` slot for an icon before the value, such as a lock. It is the only icon slot honored while `toggleable` is `true`.

File: `examples/password-input/icon-leading.vue`

### Content

#### Monospace

Use `monospace` for a token shown once, in an `InputGroup`: a `key` icon in the `leading` slot, `readonly` keeps the only copy from being edited, and a `CopyButton` joined at the end copies it without revealing it. `monospace` draws the revealed token in the code face so it reads character by character; `autocomplete="off"` keeps password managers away.

File: `examples/password-input/monospace.vue`

### Behavior

#### Without toggle

Use `toggleable=false` for a secret people never need to reveal, such as a recovery code. It renders a plain password field with no visibility toggle and frees the `trailing` slot.

File: `examples/password-input/without-toggle.vue`

#### Max length

Use `max-length` to cap a new password, here at 128 characters through the native `maxlength`, so passphrases fit; the rule is in `Field.Description`.

File: `examples/password-input/max-length.vue`

### Compositions

#### With requirements

Use it for a new password: `PasswordRequirements` under the field in the same `Field`, where each rule chip turns to the success tone and shows its check as the typed value meets it.

File: `examples/password-input/with-requirements.vue`
