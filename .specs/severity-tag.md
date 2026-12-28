---
name: severity-tag
category: content
structure: monolithic
status: implemented
spec_version: 5
checksum: be166d2e46acba9a0635786e9fd75cd60d595f9b3f805f7cf5eda0ddfb12bf37
created: 2026-11-10
last_updated: 2026-12-28
---

# SeverityTag — Component Spec

## Purpose

Use SeverityTag only for a level on the critical to info scale of findings and alerts; the state of a resource is a StatusIndicator, and any other category word is a Tag.

SeverityTag labels an item with its place on an ordered severity scale: critical, high, medium, low or info. The level reads from a four-bar glyph, where the filled bars count the level, and from the label, so two levels never depend on colour alone to differ. It differs from `tag`, whose `severity` prop is a colour tone (success, warning, danger) with no order between values.

## When to use

- Show how severe an alert, finding, detection, incident or vulnerability is, in a table cell, a list row or a detail header.
- Rank items on a fixed five-step scale where critical and high must stay visibly distinct.

## When NOT to use

- The value is an outcome or a status with no order (allowed, blocked, healthy): use `tag`.
- The value is a count or a one-word indicator on an icon or avatar: use `badge`.
- The user can select or remove the value (a severity filter): use `chip`.

## Related

- `tag`: a toned status or category label; use it for outcomes and states, not for an ordered level.
- `badge`: a dense count or short-label indicator.
- `chip`: an interactive or removable token, for severity filters.

## Best practices

- Keep the default label (the level name from the locale catalog, translated under `ConfigProvider`) so the text always names the level; override `label` only when the product glossary names the level differently.
- Use one SeverityTag per row, in its own column, so the glyphs line up and the scale reads down the column.
- Do not pair the tag with a toned `tag` for the same level; the glyph and the ramp already carry it.

## Usage

```vue
<script setup>
  import SeverityTag from '@aziontech/ui/severity-tag'
</script>

<template>
  <SeverityTag
    severity="high"
    size="medium"
  />
</template>
```

## Props

| Prop       | Type                                                  | Default    | Required | JSDoc                                                                                         |
| ---------- | ----------------------------------------------------- | ---------- | -------- | --------------------------------------------------------------------------------------------- |
| `severity` | `'critical' \| 'high' \| 'medium' \| 'low' \| 'info'` | `'info'`   | false    | Severity level on the findings scale (exported as `SeverityTagSeverity`, distinct from the shared status `Severity`); sets how many glyph bars fill, their colour and the default label. |
| `label`    | `string`                                              | `''`       | false    | Text of the tag. Empty uses the locale catalog (`Critical`, `High`, `Medium`, `Low`, `Info`). |
| `size`     | `'small' \| 'medium'`                                 | `'medium'` | false    | Size token; `medium` is 24px tall, `small` is 20px.                                           |

## Events

| _none_ | — | — |

## Slots

| Slot      | Scope | Notes                    |
| --------- | ----- | ------------------------ |
| `default` | —     | Replaces the label text. |

## States

- Visual states: `default` (static, non-interactive)
- `data-severity` mirrors the `severity` prop: `critical` | `high` | `medium` | `low` | `info`
- `data-size` mirrors the `size` prop: `small` | `medium`
- Filled bars per level: critical 4, high 3, medium 2, low 1, info 0

## Motion & Animations

_none_

## Tokens

| Region                  | Token (TOKENS.md)                                                                                                                                                                  |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| typography (both sizes) | `.text-label-sm`                                                                                                                                                                   |
| surface                 | `var(--bg-canvas)`                                                                                                                                                                 |
| border                  | `var(--border-default)` at `var(--border-width-default)`                                                                                                                           |
| text                    | `var(--text-default)`                                                                                                                                                              |
| spacing (medium)        | `var(--spacing-xs)` horizontal padding and glyph gap                                                                                                                               |
| spacing (small)         | `var(--spacing-2xs)` horizontal padding and glyph gap                                                                                                                              |
| shape                   | `var(--shape-control)`                                                                                                                                                             |
| glyph bar (filled)      | `var(--severity-critical)` · `var(--severity-high)` · `var(--severity-medium)` · `var(--severity-low)`; info fills no bar, and `var(--severity-info)` colors info series in charts |
| glyph bar (empty)       | `var(--border-default)`                                                                                                                                                            |

## Theme gaps

_None._

## Accessibility (WCAG 2.2 AA)

- Visible focus: not focusable; the tag is static text and takes no `tabindex`.
- Keyboard map: none; the tag has no interaction.
- ARIA: the glyph is `aria-hidden="true"`; the visible text names the level, so the tag needs no `role` or `aria-label`.
- Contrast ≥4.5:1 for the label (`var(--text-default)` on `var(--bg-canvas)`) and ≥3:1 for every filled bar on `var(--bg-canvas)` in both themes.
- No motion, so no `motion-reduce:*` fallback is needed.
- Touch target: not applicable; the tag is not interactive.

## Examples

- Default: one tag at the default level, `info` (`default.vue`).
- Critical, High, Medium, Low: one tag per other `severity` value, one file each (`critical.vue`, `high.vue`, `medium.vue`, `low.vue`); the axis is `severity`, so it stands in for Variants.
- Sizes: one comparison file rendering both `size` values for one level (`sizes.vue`).

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
