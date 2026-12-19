---
title: "Password Requirements"
description: "Live checklist of password rules shown under a `PasswordInput`: a caption followed by one chip per rule, each chip turning to the success tone with a check as the typed value satisfies it."
import: "@aziontech/ui/password-requirements"
structure: monolithic
stability: ga
url: https://design.azion.run/components/password-requirements
md_url: https://design.azion.run/components/password-requirements.md
json_url: https://design.azion.run/components/password-requirements.json
---

# Password Requirements

> Live checklist of password rules shown under a `PasswordInput`: a caption followed by one chip per rule, each chip turning to the success tone with a check as the typed value satisfies it. Put it in the same `Field` as the `PasswordInput`, under it; the entry also exports `DEFAULT_PASSWORD_REQUIREMENTS` and the `PasswordRequirementsRule` type so a form validates with the same rules it shows. `DEFAULT_PASSWORD_REQUIREMENTS` is typed `PasswordRequirementsPatternRule[]` (exported too): every built-in rule has a `key` and a `RegExp` `test`, so `rule.test.test(value)` type-checks without narrowing; a custom rule list stays `PasswordRequirementsRule[]`, whose `test` may be a predicate. `@aziontech/ui/password-requirements-root` points straight at the component, for an app that only renders the checklist; the rules and types stay on `@aziontech/ui/password-requirements`.

- Import (dot notation): `import PasswordRequirements from '@aziontech/ui/password-requirements'`
- Root only (tree-shakeable): `import PasswordRequirementsRoot from '@aziontech/ui/password-requirements-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [password-requirements.json](password-requirements.json)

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

## When to use

- A new-password field (sign-up, reset, change password) where the user must meet explicit rules.

## When not to use

- A sign-in password field: render `password-input` alone; the rules do not apply to an existing password.
- A free-form strength meter: not provided; compose your own.

## Do

- Bind `value` to the same ref as the `PasswordInput` `v-model`.
- Validate on submit with `DEFAULT_PASSWORD_REQUIREMENTS` (or your own array) so the error and the chips never disagree.
- Pass `requirements` to replace the rule set and `title` to localize the caption.

## Related

- [password-input](password-input.md): the control whose value this checklist evaluates.
- [field](field.md): place both inside one `Field` so the label and description stay together.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `requirements` | `PasswordRequirementsRule[]` | `DEFAULT_PASSWORD_REQUIREMENTS` | Rules rendered as chips, one per entry. Defaults to the built-in rule set; an empty array renders only the caption. |
| `title` | `string` | `''` | Caption that opens the row and names the group for assistive tech. Empty uses the locale catalog (`Must contain:`). |
| `value` | `string` | `''` | Password every rule is evaluated against; pass the PasswordInput value. |

## States

- Each chip carries `data-validated` when its rule passes.
- `DEFAULT_PASSWORD_REQUIREMENTS` lists its rules in the order people expect to read them: length, lowercase, uppercase, number, special character.
- The row reflows as chips wrap. A chip widens to make room for its check through a `0fr → 1fr` grid track (the sanctioned width recipe), so no height, width or margin is animated.

## Accessibility

- Keyboard map: _none_.
- ARIA: root `role="group"` named by the caption through `aria-labelledby`; the check icons are `aria-hidden`, so each chip ends with visually hidden state text from the locale catalog (`passwordRequirements.met` / `passwordRequirements.unmet`: `met` / `not met`) and the state is never conveyed by colour and icon alone.
- Direction: the check icon slides in from the inline start (`-translate-x-1`, mirrored under `rtl:`).
- Announcement: once typing pauses for one second, the progress (`passwordRequirements.progress`, `2 of 5 requirements met`) is spoken through `useAnnouncer`, the page's one polite live region; the checklist renders no live region of its own, and nothing is announced on load.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it under a `PasswordInput` in a `Field` when people set a new password. Each chip turns to the success tone as the typed password meets its rule.

File: `examples/password-requirements/default.vue`
