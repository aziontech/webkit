---
name: badge
category: content
structure: monolithic
status: implemented
spec_version: 5
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=476-909
  node_id: 476:909
checksum: 22ac4faa3a72f3d70ae01f259db747d1ea85aacc229299d8f39365804cff29fd
created: 2026-06-23
last_updated: 2026-12-28
---

# Badge — Component Spec

## Purpose

Use Badge only for a number attached to something else (unread count, 12, 99+). For the state of a resource use StatusIndicator, for a category or outcome word use Tag, for a removable or selectable token use Chip, and for the "+N" of a truncated list use OverflowCount.

Badge is a compact, non-interactive count with severity-based color coding, commonly overlaid on icons, avatars or buttons, or set beside a heading. It differs from its sibling `tag`: `tag` carries words (optional leading icon, optional pill shape, masked surfaces), whereas `badge` carries a number on a fully filled surface with no icon affordance.

## When to use

- A number attached to another element: a bell with its unread count, a section heading with how many items it holds.
- Color the count through `variant` (the brand look: `primary`, `secondary`) or `severity` (neutral / info / success / warning / danger) with a fully filled surface; `severity` wins when both are set.

## When NOT to use

- A status word (Active, Failed, Deploying): use `status-indicator`.
- A category or outcome word (Production, Beta, Allowed): use `tag`.
- The label is user-removable or selectable: use `chip`.
- The "+N" that opens the hidden items of a truncated list: use `overflow-count`.

## Related

- `tag`: labelled status/category chip with optional icon and pill shape; use when the label is descriptive, not a count.
- `chip`: interactive/removable token; use when the user can select or dismiss it.

## Best practices

- Keep the content to a number (`12`, `99+`); words belong in `tag` or `status-indicator`.
- Drive color from `variant` or `severity`, never a hardcoded color or a raw palette class.

## Usage

```vue
<script setup>
  import Badge from '@aziontech/ui/badge'
</script>

<template>
  <Badge
    label="99"
    variant="primary"
    size="medium"
  />
</template>
```

## Props

| Prop       | Type                                                                                       | Default     | Required | JSDoc                                                                                                                                                                                                                                                                                                             |
| ---------- | ------------------------------------------------------------------------------------------ | ----------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`    | `string`                                                                                   | `''`        | false    | Fallback text when the default slot is empty.                                                                                                                                                                                                                                                                     |
| `variant`  | `'primary' \| 'secondary'` | `'primary'` | false | Brand look of the badge surface and label, used when `severity` is not set. |
| `severity` | `'neutral' \| 'info' \| 'success' \| 'warning' \| 'danger'` | — | false | Status colour of the badge surface and label; wins over `variant` when set. `neutral` uses the `var(--bg-surface)` / `var(--text-default)` surface. The values are the shared `Severity` scale (exported from this component). |
| `size`     | `'small' \| 'medium' \| 'large'`                                                           | `'medium'`  | false    | Size token; `small` is 20px tall, `medium` is 24px, `large` is 30px (at the default text size; every size scales with it).                                                                                                                                                                                                                                              |

## Events

| _none_ | — | — |

## Slots

| Slot      | Scope | Notes                                           |
| --------- | ----- | ----------------------------------------------- |
| `default` | —     | Main content; falls back to `label` when empty. |

## States

Badge is non-interactive: it has no hover, focus, active, or disabled states and emits no events. Variants are exposed verbatim as `data-*` attributes on the root for Tailwind variant styling and for test/Code-Connect hooks:

- `data-severity` mirrors the `severity` prop when it is set (`neutral` | `info` | `success` | `warning` | `danger`).
- `data-variant` mirrors the `variant` prop when `severity` is not set (`primary` | `secondary`).
- `data-size` mirrors the `size` prop (`small` | `medium` | `large`).

## Motion & Animations

_none_

## Tokens

| Region                     | Token (TOKENS.md)                                                   |
| -------------------------- | ------------------------------------------------------------------- |
| typography (medium, large) | `.text-label-md` + `leading-none` (Figma Typography/Label/md, 14px) |
| typography (small)         | `.text-label-sm` + `leading-none` (Figma Typography/Label/sm, 12px) |
| spacing (medium, large)    | `var(--spacing-xs)` horizontal padding                              |
| spacing (small)            | `var(--spacing-2xs)` horizontal padding                             |
| shape (all severities)     | `var(--shape-control)`                                             |
| surface (primary)          | `var(--primary)` / `var(--primary-foreground)`                        |
| surface (secondary)        | `var(--secondary)` / `var(--secondary-foreground)`                    |
| surface (success)          | `var(--success)` / `var(--success-foreground)`                        |
| surface (info)             | `var(--info)` / `var(--info-foreground)`                              |
| surface (warning)          | `var(--warning)` / `var(--warning-foreground)`                        |
| surface (danger)           | `var(--danger)` / `var(--danger-foreground)`                          |
| surface (default)          | `var(--bg-surface)` / `var(--text-default)`                         |

## Theme gaps

_none_

## Accessibility (WCAG 2.2 AA)

- Visible focus: not applicable: Badge is non-interactive (no focus, no keyboard, no tab stop).
- Keyboard map: none: Badge is not focusable and exposes no interactive affordance.
- ARIA: the root is a presentational `<span>`; consumers that use the badge as a live count should label the host control (e.g. `aria-label="3 unread"`) since the visual label alone is not announced as status.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): every severity pairs a surface token with its matching `-foreground` (or `--text-default` for `neutral`), which the theme guarantees in both light and dark.
- `motion-reduce:*`: not applicable: Badge is static (no motion).
- Touch target: not applicable: Badge is non-interactive.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: none mirror.
- Keyboard: no horizontal arrow-key logic.
- Isolation: the label renders `dir="auto"`, so a value in another script keeps its own direction; a label with no letter (a count, `+3`, `-12%`) renders `dir="ltr"`, so its sign and unit stay in order in every engine.

## Examples

- Default
- Secondary: `variant="secondary"` for a count that sits beside the primary one, such as drafts.
- Neutral: `severity="neutral"` for a count with no outcome, such as archived items.
- Info: `severity="info"` for a count of things to read, such as updates.
- Success: `severity="success"` for a count of good outcomes, such as passed checks.
- Warning: `severity="warning"` for a count that needs attention, such as warnings.
- Danger: `severity="danger"` for a count of failures, such as errors.
- Sizes: one comparison file rendering every `size` label side-by-side.

<!-- Loading/Disabled examples are omitted: Badge declares neither prop and is non-interactive, so there are no such states to demonstrate (consistent with the canonical layout, which gates those examples on the props existing). -->

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
