---
title: "Severity Tag"
description: "Use SeverityTag only for a level on the critical to info scale of findings and alerts; the state of a resource is a StatusIndicator, and any other category word is a Tag."
import: "@aziontech/ui/severity-tag"
structure: monolithic
stability: ga
url: https://design.azion.run/components/severity-tag
md_url: https://design.azion.run/components/severity-tag.md
json_url: https://design.azion.run/components/severity-tag.json
---

# Severity Tag

> Use SeverityTag only for a level on the critical to info scale of findings and alerts; the state of a resource is a StatusIndicator, and any other category word is a Tag. SeverityTag labels an item with its place on an ordered severity scale: critical, high, medium, low or info. The level reads from a four-bar glyph, where the filled bars count the level, and from the label, so two levels never depend on colour alone to differ. It differs from `tag`, whose `severity` prop is a colour tone (success, warning, danger) with no order between values.

- Import: `import SeverityTag from '@aziontech/ui/severity-tag'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, Generative UI
- API as JSON: [severity-tag.json](severity-tag.json)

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

## When to use

- Show how severe an alert, finding, detection, incident or vulnerability is, in a table cell, a list row or a detail header.
- Rank items on a fixed five-step scale where critical and high must stay visibly distinct.

## When not to use

- The value is an outcome or a status with no order (allowed, blocked, healthy): use `tag`.
- The value is a count or a one-word indicator on an icon or avatar: use `badge`.
- The user can select or remove the value (a severity filter): use `chip`.

## Do

- Keep the default label (the level name from the locale catalog, translated under `ConfigProvider`) so the text always names the level; override `label` only when the product glossary names the level differently.
- Use one SeverityTag per row, in its own column, so the glyphs line up and the scale reads down the column.
- Do not pair the tag with a toned `tag` for the same level; the glyph and the ramp already carry it.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `level` is now `severity`.

## Related

- [tag](tag.md): a toned status or category label; use it for outcomes and states, not for an ordered level.
- [badge](badge.md): a dense count or short-label indicator.
- [chip](chip.md): an interactive or removable token, for severity filters.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `severity` | `'critical' \| 'high' \| 'medium' \| 'low' \| 'info'` | `'info'` | Severity level on the findings scale (exported as `SeverityTagSeverity`, distinct from the shared status `Severity`); sets how many glyph bars fill, their colour and the default label. |
| `label` | `string` | `''` | Text of the tag. Empty uses the locale catalog (`Critical`, `High`, `Medium`, `Low`, `Info`). |
| `size` | `'small' \| 'medium'` | `'medium'` | Size token; `medium` is 24px tall, `small` is 20px. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Replaces the label text. |

## States

- Visual states: `default` (static, non-interactive)
- `data-severity` mirrors the `severity` prop: `critical` | `high` | `medium` | `low` | `info`
- `data-size` mirrors the `size` prop: `small` | `medium`
- Filled bars per level: critical 4, high 3, medium 2, low 1, info 0

## Accessibility

- Keyboard map: none; the tag has no interaction.
- ARIA: the glyph is `aria-hidden="true"`; the visible text names the level, so the tag needs no `role` or `aria-label`.
- No motion, so no `motion-reduce:*` fallback is needed.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Severities

#### Default

Use for a finding or an alert that informs and needs no action: `severity="info"`, the default level, at `size="medium"`.

File: `examples/severity-tag/default.vue`

#### Critical

Use for the most severe finding, such as an exploited vulnerability, the top of the scale from critical to info. All four bars fill, so critical and high stay distinct without colour.

File: `examples/severity-tag/critical.vue`

#### High

Use for a severe finding that is not yet critical, such as an attack the firewall blocked.

File: `examples/severity-tag/high.vue`

#### Medium

Use for a finding to review soon, such as a misconfigured header.

File: `examples/severity-tag/medium.vue`

#### Low

Use for a minor finding that can wait.

File: `examples/severity-tag/low.vue`

### Sizes

#### Sizes

Both sizes side by side at one level: `small` (20px) for a dense table cell, `medium` (24px, the default) for a list row or a detail header.

File: `examples/severity-tag/sizes.vue`
