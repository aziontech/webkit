---
name: input
category: input
structure: monolithic
status: implemented
spec_version: 17
checksum: 8d0a67f94906c3f35accaf0d0cfc4e17b929038240da70c6c87ec4353e18e510
created: 2026-05-22
last_updated: 2026-12-27
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=562-6774
  node_id: 562:6774
---

# Input — Component Spec

## Purpose

Single-line text input for forms and inline editing. Renders a bordered field with optional leading/trailing icon slots. Visual states (hover, focus, filled) are driven by native CSS pseudo-classes, not props. The component is the field only: labels, helper text, and error messages live in the wrapping form-field layer.

## When to use

- Capture a single line of free-form text (names, titles, search terms).
- Use Input with a search icon to filter a list in place; to open the ⌘K palette use SearchTrigger.

## When NOT to use

- The value spans multiple lines: use `textarea`.
- The value is strictly numeric: use `number-input`.
- The user must choose from a fixed set: use `select` / `multi-select`.

## Related

- `textarea`: multi-line free text.
- `number-input`: numeric input with stepper semantics.
- `field`: wraps this input with label, description and error; the input reads its id, `aria-describedby` and state from it.

## Best practices

- Wrap it in `Field` when you need a label, helper text, or validation message.
- Set an appropriate `type`/`inputmode` for the content (email, url, …).
- Set `monospace` on a field whose value is code-like: a CLI command, an ID, a token, a hash, a path. Pair it with `:spellcheck="false"`.
- A read-only command or ID the user copies: `readonly` + `monospace` inside an `InputGroup` with a `CopyButton`, and a description saying why it cannot change.
- Do not set `monospace` on prose values (names, titles, e-mails, domains typed by the user).
- Do not restyle a read-only field (dashed border, transparent fill): it is the same filled field, made non-editable; the reason belongs in the field's description.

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

## Props

| Prop           | Type                             | Default     | Required | JSDoc                                                                                                                                                                                                                                                                                                                                                                                                     |
| -------------- | -------------------------------- | ----------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `placeholder`  | `string`                         | `''`        | false    | Placeholder shown when the field is empty.                                                                                                                                                                                                                                                                                                                                                                |
| `type`         | `'text' \| 'email' \| 'url'`     | `'text'`    | false    | Native input type. Restricted to single-line text variants the field treats identically (`url` brings the phone keyboard with `/` and `.com` for an endpoint or a webhook address); a number is `number-input`, a secret `password-input`, a phone `phone-input`, a date `date-picker`.                                                                                                                   |
| `maxLength`    | `number \| undefined`            | `undefined` | false    | Native `maxlength` — maximum number of characters allowed.                                                                                                                                                                                                                                                                                                                                                |
| `autocomplete` | `string \| undefined`            | `undefined` | false    | Native `autocomplete` token on the `<input>` (e.g. `email`, `username`, `off`). Omitted when unset.                                                                                                                                                                                                                                                                                                       |
| `spellcheck`   | `boolean \| undefined`           | `undefined` | false    | Native `spellcheck` on the `<input>`. Set `false` for slugs, IDs and domains; `false` also sets `autocapitalize="none"` and `autocorrect="off"`, so a phone does not capitalize a case-sensitive key (a passed attribute wins). Omitted when unset: the default is an explicit `undefined`, because Vue would otherwise cast an absent boolean to `false` and render `spellcheck="false"` on every field. |
| `size`         | `'small' \| 'medium' \| 'large'` | `'medium'`  | false    | Size token; affects height only — padding and typography are constant. Heights: small=28px, medium=32px, large=40px.                                                                                                                                                                                                                                                                                      |
| `disabled`     | `boolean`                        | `false`     | false    | Disables interaction and applies disabled tokens.                                                                                                                                                                                                                                                                                                                                                         |
| `readonly`     | `boolean`                        | `false`     | false    | Marks the field read-only: value is visible, focusable and copyable but not editable. Keeps the filled field (surface and solid border) with no hover border and a default cursor (`data-readonly`); distinct from the disabled field.                                                                                                                                                                    |
| `required`     | `boolean`                        | `false`     | false    | Marks the field as required; sets native `required` and `aria-required`. Visual indicator (asterisk) is owned by the wrapping form-field, not by this component.                                                                                                                                                                                                                                          |
| `invalid`      | `boolean`                        | `false`     | false    | Applies the invalid border + ring tokens and sets `aria-invalid`.                                                                                                                                                                                                                                                                                                                                         |
| `monospace`    | `boolean`                        | `false`     | false    | Sets the value and placeholder in the monospace code face (`.text-label-code-sm`) for CLI commands, IDs, tokens and hashes (`data-monospace`).                                                                                                                                                                                                                                                            |

## v-model

| Model     | Type     | Default | Emits               | Notes                                                                     |
| --------- | -------- | ------- | ------------------- | ------------------------------------------------------------------------- |
| `v-model` | `string` | `''`    | `update:modelValue` | The field value via `defineModel`; updates on every native `input` event. |

## Events

_none_

## Slots

| Slot       | Purpose                                                               | Notes                                                                                               |
| ---------- | --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `leading`  | Leading adornment at the inline start of the field (an icon, a unit). | Hidden from assistive tech (`aria-hidden="true"`). Logical: it sits on the right under `dir="rtl"`. |
| `trailing` | Trailing adornment at the inline end of the field.                    | Hidden from assistive tech (`aria-hidden="true"`).                                                  |

## Exposed

| Method    | Notes                                                                                                                                                                                                                                                        |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `focus()` | Moves focus to the native `<input>`. For a host that focuses the field from script (a rename that opens with the name field focused): `const field = ref<InstanceType<typeof Input> \| null>(null)` on `<Input ref="field" />`, then `field.value?.focus()`. |

## States

- Visual states: `default`, `hover`, `focus-visible`, `filled`, `disabled`, `readonly`, `invalid`
- Password managers: the `<input>` carries `data-1p-ignore`, `data-lpignore`, `data-bwignore` and `data-form-type="other"` unless it is a credential or identity field, `autocomplete` set to any token but `off`. `type="email"` alone does not count: a profile or settings address is not a sign-in, so a login or contact field states `autocomplete` (`username`, `email`). A read-only field always carries them. This keeps 1Password, LastPass, Bitwarden and Dashlane from offering a sign-in on ordinary fields (names, IDs, searches) while login fields stay fillable. A consumer attr (e.g. `data-1p-ignore="false"`) wins.
- `data-readonly` mirrors the `readonly` prop: a read-only field keeps the editable field's fill (`var(--bg-surface)`) and solid `var(--border-default)` border; it only drops the hover border and takes a default cursor. The value keeps `var(--text-default)` (readable and copyable, unlike `disabled`) and the field stays focusable. Why the value cannot change is said by the field's description, not by a different chrome. A read-only value or a placeholder wider than the field ends in an ellipsis; the browser drops it while the field is focused, so the whole value can be scrolled.
- `data-monospace` mirrors the `monospace` prop: the value and the placeholder render in `.text-label-code-sm` instead of `.text-label-sm`.
- `data-slot="input"` marks the root, so an `InputGroup` that holds the field drops its border and radius and the group's own frame is the only line around it
- `data-size` mirrors the `size` prop
- `data-disabled` mirrors the `disabled` prop: the value, the placeholder and the leading and trailing adornments take `var(--text-disabled)`
- `data-invalid` mirrors the `invalid` prop
- `data-required` mirrors the `required` prop; it draws no border of its own: the Required marker on the wrapping `Field.Label` says a field is required, and a missing value is shown as `invalid` after a failed submit
- `data-leading` / `data-trailing` mirror slot presence (driven by `$slots.leading` / `$slots.trailing`), read at render time: an icon slot passed behind a `v-if` adds or removes its icon box when the condition changes, never leaving an empty box behind
- `filled` is detected via the native `:not(:placeholder-shown)` selector: no JS state

## Motion & Animations

| Trigger                       | Animation / Transition                                            | Token  | Reduced-motion fallback         |
| ----------------------------- | ----------------------------------------------------------------- | ------ | ------------------------------- |
| state change (border/ring/bg) | `transition-colors duration-moderate-01 ease-productive-entrance` | inline | `motion-reduce:transition-none` |

## Tokens

| Region                               | Token (TOKENS.md)                                                                                                   |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| typography                           | `.text-label-sm`                                                                                                    |
| typography (`monospace`)             | `.text-label-code-sm`                                                                                               |
| surface                              | `var(--bg-surface)`                                                                                                 |
| surface (disabled)                   | `var(--bg-disabled)`                                                                                                |
| text                                 | `var(--text-default)`                                                                                               |
| text (placeholder/muted)             | `var(--text-muted)`                                                                                                 |
| text (disabled)                      | `var(--text-disabled)`                                                                                              |
| border (default)                     | `var(--border-default)`                                                                                             |
| border (hover)                       | `var(--border-strong)`                                                                                              |
| border (invalid)                     | `var(--danger-border)`                                                                                              |
| ring (focus)                         | `var(--ring-color)`                                                                                                 |
| ring offset (focus)                  | `var(--input-ring-offset, var(--bg-canvas))` — host-tunable via the inherited `--input-ring-offset` custom property |
| spacing (horizontal padding)         | `var(--spacing-sm)`                                                                                                 |
| icon size (adornment slots)          | `.text-label-sm`, `.text-body-md` on a coarse pointer: the glyph matches the field text                             |
| spacing (gap between icon and input) | `var(--spacing-xs)`                                                                                                 |
| shape                                | `var(--shape-control)`                                                                                              |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: a 2px ring in `--ring-color` with a 2px offset (`focus-within:ring-2 focus-within:ring-offset-2`), with the offset color resolving `var(--input-ring-offset, var(--bg-canvas))`, applied via `focus-within` on the field wrapper so the ring covers the whole control including icon slots. A host that places the field on a surface other than the canvas (a raised popover, a drawer) declares `--input-ring-offset` on any ancestor; custom properties inherit, so one declaration retunes the ring gap of every field inside it (this is how `date-picker`'s fields panel matches its raised popover).
- Keyboard map: `Tab` focuses the input; standard text-editing keys apply.
- Direction: the `<input>` sets `dir="auto"` once it holds a value, so a value typed in another script keeps its own direction inside right-to-left UI. An empty field sets no `dir`: it follows the page direction, so its placeholder sits at the inline start. A `dir` attribute overrides it.
- ARIA: `aria-invalid` is bound to the `invalid` prop; `aria-required` to the `required` prop; icon slots are `aria-hidden="true"` (decorative).
- Contrast ≥4.5:1 (text) / ≥3:1 (icons), including disabled state.
- `motion-reduce:transition-none` on every transition-bearing class.
- Touch target: drawn 28 / 32 / 40 px tall by `size` on every pointer; on a coarse pointer an invisible `aria-hidden` child (`data-slot="touch-target"`) shown only under `pointer-coarse:` extends the hit area to at least 44 px tall (a tap on it focuses the field). The drawn field does not grow, so it keeps lining up with the buttons beside it.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: the icon slots are the consumer's; a directional glyph there is mirrored under `dir="rtl"` by the stylesheet, and Input adds no mirror class of its own.
- Keyboard: no horizontal arrow-key logic.
- User data: the `<input>` sets `dir="auto"` while it holds a value; a `dir` attribute overrides it.

## Responsive

- Touch: on coarse pointers (`pointer-coarse:`) the typed text steps up to 16 px (`text-body-md`; `text-label-code-lg` in the code face), so iOS Safari does not zoom the page when the field takes focus; fine pointers keep the dense size.

## Examples

- Default
- Email: justification: documents `type="email"` (native browser keyboard / validation surface) since the `type` prop is restricted and its values look the same.
- Url: justification: documents `type="url"`, which differs from `text` only in the phone keyboard, on a webhook address.
- Sizes: one comparison file rendering all three sizes side by side (canonical composite example).
- Filled: justification: pre-populated `modelValue` shows the filled visual state, which is implicit (no prop) and not visible from the Default example.
- Required: a required field inside a `Field` (the state example for `required`); the border stays neutral.
- Invalid: justification: documents the `invalid` visual treatment, which is a top-level prop with distinct token bindings.
- Disabled
- Readonly: justification: the `readonly` look (filled, non-editable) is a top-level prop and not visible from the other examples; shown with `monospace` as a copyable CLI command beside a read-only ID.
- WithLeadingIcon: the `leading` slot with a globe on a domain field. Justification: documents the slot API surface from the Figma component (`hasIconLeft`/`iconLeft` in Figma).
- WithTrailingIcon: the `trailing` slot with a search glyph (`hasIconRight`/`iconRight` in Figma).
- MaxLength: justification: documents `maxLength` as a hard character cap; behavior is invisible from props alone and only observable while typing.

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const variantClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond those `contributing/rules/naming.md` § 4 lists (`default.vue` first, one file per value of a meaning axis, one comparison file per ordered scale, one file per state the component declares), unless the spec's "Examples" section explicitly justifies the addition.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
