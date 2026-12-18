---
name: password-input
category: input
structure: monolithic
status: implemented
spec_version: 10
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=3714-10788&m=dev
  node_id: 3714:10788
checksum: d3157564472d00b207ec250aa173b2f1d59a818a15f1b3f542ecebf50375bb07
created: 2026-06-16
last_updated: 2026-12-18
---

# Input Password — Component Spec

## Purpose

Single-line password input for forms. Renders a bordered field with a built-in visibility toggle button on the trailing edge that flips the native `type` between `password` and `text`. Shares the visual language of `Input` (same heights, borders, focus ring, disabled treatment). The component is the field only: labels, helper text, and strength meters live in the wrapping form-field layer.

Aligned with Figma frame `3714:10788` (Azion UI / PasswordInput). The token mapping was originally inferred from the `input` sibling because the Figma MCP was unreachable during spec authoring; it has since been **reconciled against the frame** as rendered inside the password field frame (`2027:3212`), which corrected the trailing padding to `var(--spacing-xs)` and the visibility toggle to the 28 px (`small`) `IconButton`. One frame value is deliberately not adopted: the border width stays at the shared 1 px rather than the frame's `var(--border-width-default)` (0.8 px), because this component's contract is to share `Input`'s borders and `Input` is still on 1 px, moving one without the other would break that stated invariant. Adopting it is a coordinated follow-up across every bordered input.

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
- Set `monospace` on a secret that is code-like: an API token, a client secret, a signing key. Pair it with `autocomplete="off"` and `:spellcheck="false"`, so a revealed token reads character by character (`0`/`O`, `l`/`1`).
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
| `monospace`    | `boolean`                                       | `false`              | false    | Sets the value and placeholder in the monospace code face (`.text-label-code-sm`) for API tokens, client secrets and keys (`data-monospace`). Same prop as on `Input`.                               |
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
- `data-monospace` mirrors the `monospace` prop: the value (masked or revealed) and the placeholder render in `.text-label-code-sm` instead of `.text-label-sm`.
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
| typography                           | `.text-label-sm`                                                        |
| typography (`monospace`)             | `.text-label-code-sm`                                                   |
| surface                              | `var(--bg-surface)`                                                     |
| surface (disabled)                   | `var(--bg-disabled)`                                                    |
| text                                 | `var(--text-default)`                                                   |
| text (placeholder/muted)             | `var(--text-muted)`                                                     |
| text (disabled)                      | `var(--text-disabled)`                                                  |
| border (default)                     | `var(--border-input)`                                                   |
| border (hover)                       | `var(--border-strong)`                                                  |
| border (invalid)                     | `var(--danger-border)`                                                  |
| ring (focus)                         | `var(--ring-color)`                                                     |
| spacing (inline start)               | `var(--spacing-md)`                                                     |
| spacing (inline end)                 | `var(--spacing-xs)`                                                     |
| spacing (gap between icon and input) | `var(--spacing-xs)`                                                     |
| shape                                | `var(--shape-control)`                                                  |
| visibility toggle                    | `IconButton` `variant="ghost"` `size="small"` (28 px — `var(--size-7)`) |

## Theme gaps

| Figma variable                                        | Temporary primitive              | Follow-up                                                                                                                                                                                                                                                                         |
| ----------------------------------------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--border-width-default` (0.8 px) on the field border | the shared 1 px `border` utility | Not a missing token — the token exists; it is unadopted for consistency. Migrate every bordered input (`Input`, `NumberInput`, `Select`, `Textarea`, `PasswordInput`, …) to `border-(length:--border-width-default)` in one coordinated PR, then regenerate the visual baselines. |

## Accessibility (WCAG 2.1 AA)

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

- Default
- IconLeading: justification: documents the `leading` slot, which is the only icon slot honored when `toggleable=true`.
- Filled: justification: pre-populated `modelValue` shows the filled visual state and the masked rendering; not visible from the Default story.
- Invalid: justification: documents the `invalid` visual treatment, which is a top-level prop with distinct token bindings.
- MaxLength: justification: documents `maxLength` as a hard character cap; behavior is invisible from props alone and only observable while typing.
- Monospace: justification: the code face is only visible once the value is revealed; shows an API token field (`monospace`, `autocomplete="off"`, a `key` icon in `leading`) in an `InputGroup` with a `CopyButton` joined at its end, whose toggle reveals the token.
- WithRequirements: justification: the new-password pattern, `PasswordRequirements` under the field in the same `Field`, checked live as the value is typed.
- Sizes: justification: per `size`; a `medium` field beside a `medium` `Input` in one row, and the default `large`.
- Disabled
- WithoutToggle: justification: documents `toggleable=false`, the plain password field with no toggle that frees the `trailing` slot; the built-in toggle (`toggleable=true`, the default) is the defining feature of this component vs `Input` and shows in Default.

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/semantic/animations.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const kindClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond Default + per `variant` + per `size` + Disabled, unless the spec's "Examples" section explicitly justifies the addition.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
