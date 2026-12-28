---
name: spinner
category: feedback
structure: monolithic
status: implemented
spec_version: 7
checksum: 22d599e1e3e36901997aff74b0a84eba2efa135b74bed1a056dc171415758a0e
style_seam: true
created: 2026-05-22
last_updated: 2026-12-28
---

# Spinner — Component Spec

## Purpose

Use Spinner only for an inline busy mark in a row, log line or custom control that has no loading prop; buttons use their own `loading`, a loading region with a known shape uses Skeleton, and measurable work uses Progress.

A small rotating mark that says work is in progress, for a row, a log line or a custom control that has no loading state of its own. It is decorative by default; with an `aria-label` it becomes a `status` region that announces the work, and it stops rotating under reduced motion.

## When to use

- An inline busy mark inside a row, log line or custom control that has no loading state of its own.
- A small in-progress indicator next to text in a toast or status row.

## When NOT to use

- A button waiting on its action: set `loading` on `button`, `icon-button` or `highlight-button`.
- Content that is still loading: use `skeleton`.
- Progress you can measure: use `progress`.
- A status with a color and a label: use `status-indicator`.

## Related

- `skeleton`: reserves the shape of content while it loads.
- `progress`: determinate progress.
- `button`: renders a Spinner itself when `loading` is set.

## Best practices

- Its one prop is `ariaLabel`: size it with a `size-*` class (`size-3`, `size-4`) and color it through the inherited text color (it strokes `currentColor`).
- `class` on its tag is its sizing API, not a restyle: the spec is a `style_seam`, so `azion-ui/no-style-override` accepts `<Spinner class="size-4" />`. Keep the class to a `size-*` and, when it must differ from the surrounding text, a text color token.
- Without `aria-label` it is `aria-hidden`: announce the busy state on the surrounding element (`aria-busy`, a live region or visible text). A standalone Spinner that is the only sign of the wait sets `aria-label` (`aria-label="Loading"`); it then renders `role="status"` with that name, so the wait is announced. Do not set it inside a control that already announces its own busy state (a `loading` button).
- The spin stops under reduced motion, so pair it with text when the wait matters.

## Usage

```vue
<script setup>
  import Spinner from '@aziontech/ui/spinner'
</script>

<template>
  <Spinner class="size-4" />
  <!-- standalone: the only sign of the wait, so it announces itself -->
  <Spinner
    class="size-4"
    aria-label="Loading"
  />
</template>
```

## Props

| Prop        | Type     | Default | Required | JSDoc                                                                                                                                          |
| ----------- | -------- | ------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `ariaLabel` | `string` | `''`    | false    | Accessible name; when set the spinner renders role status with this name, otherwise it stays aria-hidden. Size and color come through `class`. |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`

## Motion & Animations

| Trigger                | Animation / Transition | Token         | Reduced-motion fallback      |
| ---------------------- | ---------------------- | ------------- | ---------------------------- |
| always (while mounted) | `animate-spin`         | Tailwind core | `motion-reduce:animate-none` |

## Tokens

| Region     | Token (TOKENS.md)      |
| ---------- | ---------------------- |
| typography | .text-body-sm          |
| surface    | `var(--bg-surface)`    |
| text       | `var(--text-default)`  |
| spacing    | `var(--spacing-3)`     |
| shape      | `var(--shape-control)` |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Visible focus: not applicable: the spinner is not focusable.
- Keyboard map: none, the spinner is not focusable.
- ARIA: `aria-hidden="true"` by default (decorative, the surrounding element announces the wait); with `ariaLabel` set, `role="status"` and `aria-label` instead. Not focusable.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons).
- `motion-reduce:transition-none motion-reduce:transform-none` on animated states.
- Touch target: not applicable, the spinner is not interactive.

## Examples

- Default
- Sizes: the spinner scales with the theme `size-*` utilities applied through `class`, and its colour inherits from the parent.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
