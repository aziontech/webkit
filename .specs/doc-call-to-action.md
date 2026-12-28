---
name: doc-call-to-action
category: docs
structure: monolithic
status: implemented
spec_version: 6
template: 2
checksum: db0b9c39faab18a0ec364bb08087d81dcb447c26cffe402f058602e3d5294f67
created: 2026-11-14
last_updated: 2026-12-28
---

# DocCallToAction — Component Spec

## Purpose

The closing offer of a documentation page, parked at the foot of the "On this page" rail after the outline. It is a docs card built like every other card on the page: a `RegistrationFrame` with corner marks, a flat `--bg-surface` face, the wordmark at its small size, a headline, a subtitle and full-width stacked actions. Set on the rail scale (14 px headline, 12 px copy) so it never out-shouts the page outline. Every string is content passed by the page. Its actions are `{ label, href }` objects, the same shape as the marketing bands' `primaryAction` / `secondaryAction`.

## When to use

- Use DocCallToAction only in the docs 'On this page' rail; marketing bands use CallToAction.
- Once per documentation page, last in the right rail.

## When NOT to use

- In the prose column: use `CallToAction` on marketing pages or a `DocCard` link in docs.
- More than once per page.

## Related

- `DocTableOfContents`: the rail it closes.
- `RegistrationFrame`: the frame.
- `CallToAction`: the marketing closing band.

## Best practices

- One primary action; a secondary only when it is a real alternative (talk to sales).
- A one-line headline and a one-line subtitle.

## Usage

```vue
<script setup>
  import DocCallToAction from '@aziontech/ui/doc-call-to-action'
</script>

<template>
  <DocCallToAction
    title="Ready to build?"
    :primary-action="{ label: 'Start for free', href: '/signup' }"
  >
    Deploy your first application in minutes.
  </DocCallToAction>
</template>
```

**Docs tag and page JSON** (rule `azion-ui-content-channels`). The same data renders from a docs page as the `<CallToAction>` tag `DocMarkdown` mounts (braced attribute values are JSON); the text between the tags is the offer copy. It is a docs piece, so the site has no entry.

## Props

| Prop              | Type                 | Default     | Required | JSDoc                                                                        |
| ----------------- | -------------------- | ----------- | -------- | ---------------------------------------------------------------------------- |
| `title`           | `string`             | `''`        | false    | The offer's headline; names the complementary landmark.                      |
| `label`           | `string`             | `''`        | false    | Fallback copy when the default slot is empty.                                |
| `primaryAction`   | `ModuleHeaderAction` | `undefined` | false    | The primary action, `{ label, href }`; unset or an empty label renders none. |
| `secondaryAction` | `ModuleHeaderAction` | `undefined` | false    | The outlined secondary action, `{ label, href }`; unset renders none.        |

`ModuleHeaderAction` is exported: `{ label: string; href: string }`.

## Events

| _none_ | — | — |

## Slots

| Slot      | Scope | Notes                                             |
| --------- | ----- | ------------------------------------------------- |
| `default` | —     | The offer's copy, set as the headline's subtitle. |

## States

- Visual states: `default`.

## Motion & Animations

_none_

## Tokens

| Region   | Token (TOKENS.md)                                              |
| -------- | -------------------------------------------------------------- |
| face     | `var(--bg-surface)`                                            |
| frame    | From `RegistrationFrame` (`var(--border-default)`)             |
| padding  | `var(--spacing-lg)` inline, `var(--spacing-md)` block          |
| wordmark | `Brand size="small"`                                           |
| headline | `.text-heading-2xs`, `var(--text-default)`                     |
| copy     | `.text-body-xs`, `var(--text-muted)`                           |
| spacing  | `var(--spacing-md)`, `var(--spacing-xs)`, `var(--spacing-2xs)` |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- `role="complementary"` named by the visible headline (`aria-labelledby`).
- The wordmark is the `Brand` image with its own accessible name.
- Buttons come from `Button` with visible focus.

## Internationalization

- Built-in strings: none. Every visible string is content and arrives through props or slots, so the page supplies it in its own language.

## Right-to-left

- Layout: logical utilities only.
- Icons: none.
- Keyboard: unchanged.

## Responsive

- Fills the rail (about 225 px) and stops at `--container-3xs` anywhere wider, such as a Markdown content column, so it keeps the rail scale; actions stack full width.

## Performance

- Bundle budget: the `doc-call-to-action` entry in `.size-limit.json` (Brand, Button and RegistrationFrame included).

## Examples

- Default: headline, copy and one action.
- Two actions: Start for free and Talk to sales.
- Markdown: a `<CallToAction>` tag with its copy between the tags rendered by `DocMarkdown` inside `DocProse`. Justified: the docs channel.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
