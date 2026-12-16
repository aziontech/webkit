---
name: password-requirements
category: input
structure: monolithic
status: implemented
checksum: 1394b67c89d62314c194b1161e08513efa1e9da01219c91bf65eff923195fe1f
spec_version: 4
created: 2026-11-10
last_updated: 2026-12-16
---

# PasswordRequirements — Component Spec

## Purpose

Live checklist of password rules shown under a `PasswordInput`: a caption followed by one chip per rule, each chip turning to the success tone with a check as the typed value satisfies it. Put it in the same `Field` as the `PasswordInput`, under it; the entry also exports `DEFAULT_PASSWORD_REQUIREMENTS` and the `PasswordRequirementsRule` type so a form validates with the same rules it shows. `DEFAULT_PASSWORD_REQUIREMENTS` is typed `PasswordRequirementsPatternRule[]` (exported too): every built-in rule has a `key` and a `RegExp` `test`, so `rule.test.test(value)` type-checks without narrowing; a custom rule list stays `PasswordRequirementsRule[]`, whose `test` may be a predicate. `@aziontech/ui/password-requirements-root` points straight at the component, for an app that only renders the checklist; the rules and types stay on `@aziontech/ui/password-requirements`.

## When to use

- A new-password field (sign-up, reset, change password) where the user must meet explicit rules.

## When NOT to use

- A sign-in password field → render `password-input` alone; the rules do not apply to an existing password.
- A free-form strength meter → not provided; compose your own.

## Related

- `password-input` — the control whose value this checklist evaluates.
- `field` — place both inside one `Field` so the label and description stay together.

## Best practices

- Bind `value` to the same ref as the `PasswordInput` `v-model`.
- Validate on submit with `DEFAULT_PASSWORD_REQUIREMENTS` (or your own array) so the error and the chips never disagree.
- Pass `requirements` to replace the rule set and `title` to localize the caption.

## Usage

```vue
<script setup>
  import { ref } from 'vue'
  import Field from '@aziontech/ui/field'
  import PasswordInput from '@aziontech/ui/password-input'
  import PasswordRequirements, {
    DEFAULT_PASSWORD_REQUIREMENTS
  } from '@aziontech/ui/password-requirements'

  const password = ref('')
  const valid = () => DEFAULT_PASSWORD_REQUIREMENTS.every((rule) => rule.test.test(password.value))
</script>

<template>
  <Field required>
    <Field.Label>Password</Field.Label>
    <PasswordInput
      v-model="password"
      autocomplete="new-password"
    />
    <PasswordRequirements :value="password" />
  </Field>
</template>
```

## Props

| Prop           | Type                         | Default                         | Required | JSDoc                                                                                                               |
| -------------- | ---------------------------- | ------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------- |
| `requirements` | `PasswordRequirementsRule[]` | `DEFAULT_PASSWORD_REQUIREMENTS` | false    | Rules rendered as chips, one per entry. Defaults to the built-in rule set; an empty array renders only the caption. |
| `title`        | `string`                     | `''`                            | false    | Caption that opens the row and names the group for assistive tech. Empty uses the locale catalog (`Must contain:`). |
| `value`        | `string`                     | `''`                            | false    | Password every rule is evaluated against; pass the PasswordInput value.                                             |

## Events

| Event | Payload | Notes |
| ----- | ------- | ----- |

## Slots

| Slot | Scope | Notes |
| ---- | ----- | ----- |

## States

- Each chip carries `data-validated` when its rule passes.
- `DEFAULT_PASSWORD_REQUIREMENTS` lists its rules in the order people expect to read them: length, lowercase, uppercase, number, special character.
- The row reflows as chips wrap. A chip widens to make room for its check through a `0fr → 1fr` grid track (the sanctioned width recipe), so no height, width or margin is animated.

## Motion & Animations

| Trigger           | Animation / Transition                                                     | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| ----------------- | -------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| chip validated    | `transition-colors duration-fast-02 ease-productive-entrance`              | semantic (`fast-02` · `productive-entrance`)           | `motion-reduce:transition-none` |
| check icon reveal | `transition-[translate,opacity] duration-fast-02 ease-productive-entrance` | semantic (`fast-02` · `productive-entrance`)           | `motion-reduce:transition-none` |
| check track opens | `transition-[grid-template-columns] duration-fast-02 ease-productive-entrance` | semantic (`fast-02` · `productive-entrance`)       | `motion-reduce:transition-none` |

## Tokens

| Region                 | Token (TOKENS.md)           |
| ---------------------- | --------------------------- |
| chip gap               | `var(--spacing-xs)`         |
| chip padding           | `var(--spacing-2xs)`        |
| chip shape             | `var(--shape-control)`      |
| chip surface           | `var(--bg-surface-raised)`  |
| chip edge              | `var(--border-default)`     |
| chip text              | `var(--text-muted)`         |
| chip validated surface | `var(--success)`            |
| chip validated text    | `var(--success-foreground)` |
| caption text           | `var(--text-default)`       |
| typography             | `.text-label-sm`            |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: not focusable; the checklist is read-only.
- Keyboard map: _none_.
- ARIA: root `role="group"` named by the caption through `aria-labelledby`; the check icons are `aria-hidden`, so each chip ends with visually hidden state text from the locale catalog (`passwordRequirements.met` / `passwordRequirements.unmet`: `met` / `not met`) and the state is never conveyed by colour and icon alone.
- Direction: the check icon slides in from the inline start (`-translate-x-1`, mirrored under `rtl:`).
- Announcement: once typing pauses for one second, the progress (`passwordRequirements.progress`, `2 of 5 requirements met`) is spoken through `useAnnouncer`, the page's one polite live region; the checklist renders no live region of its own, and nothing is announced on load.
- Contrast: every chip uses a pair the theme documents (`--text-muted` on `--bg-surface-raised`, `--success-foreground` on `--success`), so chip text passes ≥4.5:1 in both tones and both themes.
- `motion-reduce:transition-none` on every transition.

## Examples

The examples in `packages/ui/examples/password-requirements/` render on the docs site (`/components/<name>`):

- Default — inside a `Field` under a `PasswordInput`.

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
- Do not add examples beyond Default + Types + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Types/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
