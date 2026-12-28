---
name: separator
category: layout
structure: monolithic
status: implemented
spec_version: 3
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=479-886
  node_id: 479:886
checksum: 9db3fcd8c5b801c0d58874784e8c9cc69a715c9b824ae03018e04ee6f1c74a1c
created: 2026-06-25
last_updated: 2026-12-28
---

# Separator — Component Spec

## Purpose

Thin separator line that visually splits content into groups. Renders as a full-width hairline (`horizontal`) or full-height hairline (`vertical`), and can carry centered content (an "Or"-style label) when the default slot or `label` prop is set. Unlike `ScrollArea` it adds no scrolling behaviour; it is a purely decorative-yet-semantic boundary exposing `role="separator"`.

## When to use

- Separate groups of content inside a card, form, panel or menu.
- An "Or" break between two alternative paths (social sign-in and email) with `label`.
- A vertical rule between inline items in a toolbar or meta line.

## When NOT to use

- The break between two page sections: use `spacer`.
- A bounded region that scrolls: use `scroll-area`.

## Related

- `spacer`: the frame that divides page sections, with its own rules and vertical air.
- `scroll-area`: scrolling container; Separator adds no scrolling.

## Best practices

- Size a vertical divider through its wrapper (`flex h-4 items-center`); its own `h-full` beats a height class passed to it, and in an `items-center` row it collapses to zero height.
- Keep `label` to a word or two; the default slot replaces it when you need inline markup.
- Use it to separate groups, not to add spacing; it renders `role="separator"` with `aria-orientation`.

## Usage

```vue
<script setup>
  import Separator from '@aziontech/ui/separator'
</script>

<template>
  <Separator />
  <Separator orientation="vertical" />
  <Separator label="Or" />
</template>
```

## Props

| Prop          | Type                         | Default        | Required | JSDoc                                                                              |
| ------------- | ---------------------------- | -------------- | -------- | ---------------------------------------------------------------------------------- |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | false    | Layout axis of the separator line.                                                 |
| `label`       | `string`                     | `''`           | false    | Fallback centered text shown when the default slot is empty.                       |
| `decorative`  | `boolean`                    | `false`        | false    | Purely visual line: renders role none instead of separator when there is no label. |

## Events

| _none_ | — | — |

## Slots

| Slot      | Scope | Notes                                              |
| --------- | ----- | -------------------------------------------------- |
| `default` | —     | Centered content; overrides `label` when provided. |

## States

- Visual states: `default`
- `data-orientation` mirrors the `orientation` prop: `horizontal` | `vertical`

## Motion & Animations

_none_

## Tokens

| Region                     | Token (TOKENS.md)       |
| -------------------------- | ----------------------- |
| line                       | `var(--border-default)` |
| typography (label)         | `.text-overline-sm`     |
| text (label)               | `var(--text-muted)`     |
| spacing (gap around label) | `var(--spacing-xs)`     |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Visible focus: not applicable: the separator is non-interactive and not in the tab order.
- Keyboard map: not applicable: no interactive controls.
- ARIA: root carries `role="separator"` and `aria-orientation="{orientation}"`. A labelled divider keeps the `separator` role and is named by its label through `aria-labelledby` (a separator's children are presentational, so the text alone would not reach assistive technology). `decorative` marks a line that only draws (between items that are already grouped): without a label it renders `role="none"` and no `aria-orientation`, so assistive technology skips it. A labelled divider ignores `decorative` and stays a named separator. It defaults to `false` so existing dividers keep the `separator` role.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including the disabled state: the muted label text meets the body-text ratio against canvas/surface.
- `motion-reduce:transition-none motion-reduce:transform-none` on animated states, not applicable; the component declares no motion.
- Touch target: not applicable; the component is non-interactive.

## Examples

- Default: a horizontal divider, the default `orientation`.
- WithLabel: horizontal divider with a centered `label` ("OR") in the middle. Exercises the `label` prop / default slot.
- Vertical: vertical dividers between the facts of a resource summary (the parent supplies the height); covers the `vertical` orientation.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
