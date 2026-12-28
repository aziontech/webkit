---
name: password-requirements
category: input
structure: monolithic
status: implemented
spec_version: 6
checksum: 45b8788b88e945323b240edbc4c94b72662008d26474bfeba489a12533f20987
created: 2026-11-10
last_updated: 2026-12-28
---

# PasswordRequirements — Component Spec

## Purpose

Live checklist of password rules shown under a `PasswordInput`: a caption followed by one chip per rule, each chip turning to the success tone with a check as the typed value satisfies it. Put it in the same `Field` as the `PasswordInput`, under it; the entry also exports `DEFAULT_PASSWORD_REQUIREMENTS` and the `PasswordRequirementsRule` type so a form validates with the same rules it shows. `DEFAULT_PASSWORD_REQUIREMENTS` is typed `PasswordRequirementsPatternRule[]` (exported too): every built-in rule has a `key` and a `RegExp` `test`, so `rule.test.test(value)` type-checks without narrowing; a custom rule list stays `PasswordRequirementsRule[]`, whose `test` may be a predicate. `@aziontech/ui/password-requirements-root` points straight at the component, for an app that only renders the checklist; the rules and types stay on `@aziontech/ui/password-requirements`.

## When to use

- A new-password field (sign-up, reset, change password) where the user must meet explicit rules.

## When NOT to use

- A sign-in password field: render `password-input` alone; the rules do not apply to an existing password.
- A free-form strength meter: not provided; compose your own.

## Related

- `password-input`: the control whose value this checklist evaluates.
- `field`: place both inside one `Field` so the label and description stay together.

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

| _none_         | —                   | —         |

## Slots

| _none_         | —                   | —         |

## States

- Each chip carries `data-validated` when its rule passes.
- `DEFAULT_PASSWORD_REQUIREMENTS` lists its rules in the order people expect to read them: length, lowercase, uppercase, number, special character.
- The row reflows as chips wrap. A chip widens to make room for its check through a `0fr → 1fr` grid track (the sanctioned width recipe), so no height, width or margin is animated.

## Motion & Animations

| Trigger           | Animation / Transition                                                     | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| ----------------- | -------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| chip validated    | `transition-colors duration-fast-02 ease-productive-entrance`              | semantic (`fast-02` · `productive-entrance`)           | `motion-reduce:transition-none` |
| check icon reveal | `transition duration-fast-02 ease-productive-entrance` | semantic (`fast-02` · `productive-entrance`)           | `motion-reduce:transition-none` |
| check track opens | `transition-all duration-fast-02 ease-productive-entrance` | semantic (`fast-02` · `productive-entrance`)       | `motion-reduce:transition-none` |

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

## Accessibility (WCAG 2.2 AA)

- Visible focus: not focusable; the checklist is read-only.
- Keyboard map: _none_.
- ARIA: root `role="group"` named by the caption through `aria-labelledby`; the check icons are `aria-hidden`, so each chip ends with visually hidden state text from the locale catalog (`passwordRequirements.met` / `passwordRequirements.unmet`: `met` / `not met`) and the state is never conveyed by colour and icon alone.
- Direction: the check icon slides in from the inline start (`-translate-x-1`, mirrored under `rtl:`).
- Announcement: once typing pauses for one second, the progress (`passwordRequirements.progress`, `2 of 5 requirements met`) is spoken through `useAnnouncer`, the page's one polite live region; the checklist renders no live region of its own, and nothing is announced on load.
- Contrast: every chip uses a pair the theme documents (`--text-muted` on `--bg-surface-raised`, `--success-foreground` on `--success`), so chip text passes ≥4.5:1 in both tones and both themes.
- `motion-reduce:transition-none` on every transition.

## Examples

The examples in `packages/ui/examples/password-requirements/` render on the docs site (`/components/password-requirements`):

- Default: inside a `Field` under a `PasswordInput`.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
