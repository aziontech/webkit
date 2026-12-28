---
name: doc-card-group
category: docs
structure: monolithic
status: implemented
spec_version: 6
checksum: 1754f13dcd6005157a86fc67942c52b1fca59c06e69b3fcffdbcb3485d2c8a2a
created: 2026-08-22
last_updated: 2026-12-28
---

# DocCardGroup — Component Spec

## Purpose

The framed, responsive grid a `DocCard` set sits in. The group is the frame, not each card: `RegistrationFrame` draws the perimeter and the four corner registration marks once around the whole set, the grid keeps 1px gaps, and every cell paints a 1px ring into them, so two neighbours share one hairline, an incomplete last row stays simply empty, and the set reads as one object the reader scans across rather than as loose tiles. `columns` names the widest column count; the grid always steps down toward one column on a phone unless a set of tiny cells opts into two with `mobileColumns`.

## When to use

- Around every `DocCard` set: a card outside a group has no frame and no cell ring.
- The fan-out at the top of a landing or section-index page: product tiles, a framework grid, a "what you can build" band.

## When NOT to use

- When each entry needs a full-measure sentence to be understood: use `DocItem` rows, one column, instead of cells.
- As a general-purpose layout grid for application screens; it is documentation chrome, tied to the `DocProse` ladder.

## Related

- `DocCard`: the cell this frames; the group draws the perimeter and the cells paint the internal rules.
- `RegistrationFrame`: the layout primitive that draws the frame and the corner registration marks.
- `DocProse`: the contract around it; `data-doc-block` puts the group on the block rung of the prose ladder.

## Best practices

- Pick `columns` for the widest screen and let the breakpoints do the rest; do not wrap the group in another grid.
- Leave `mobileColumns` at 1 unless every cell is a mark plus one word: a card with copy needs the whole phone width.
- Let an incomplete last row be empty; do not stretch the last card to fill it.
- Inside a `module` with `padded` off, place the group directly in the body: the header's bottom rule and the column's side rules become the group's top and sides, the group drops its own top and side rules and top corner marks, and the cells' rings land on those rules. The group's bottom rule closes the module, so the module after it passes `divided` as `false`: every seam stays one hairline.

## Usage

```vue
<script setup>
  import DocCard from '@aziontech/ui/doc-card'
  import DocCardGroup from '@aziontech/ui/doc-card-group'
</script>

<template>
  <DocCardGroup :columns="2">
    <DocCard
      title="Applications"
      icon="az az-server"
      href="/docs/applications"
    >
      Serve and cache your application at the edge, close to the people using it.
    </DocCard>
    <DocCard
      title="Firewall"
      icon="az az-shield"
      href="/docs/firewall"
    >
      Filter and secure traffic before it reaches your origin.
    </DocCard>
  </DocCardGroup>
</template>
```

## Props

| Prop            | Type               | Default | Required | JSDoc                                                                                                        |
| --------------- | ------------------ | ------- | -------- | ------------------------------------------------------------------------------------------------------------ |
| `columns`       | `1 \| 2 \| 3 \| 4` | `2`     | false    | Column count at the large breakpoint. A Markdown `CardGroup cols` attribute maps here (through DocMarkdown). |
| `mobileColumns` | `1 \| 2`           | `1`     | false    | Column count on a phone. Two only pays when the cells are a mark plus a word.                                |

## Events

| _none_ | — | — |

## Slots

| Slot      | Scope | Notes                   |
| --------- | ----- | ----------------------- |
| `default` | —     | The `DocCard` children. |

## States

- Visual states: `default` (the component is not interactive and holds no state)
- `data-columns` and `data-mobile-columns` mirror `columns` and `mobileColumns`; Tailwind data-variants switch the grid's column count on them at the `sm` and `lg` breakpoints
- `data-doc-block` is the `DocProse` contract (the group takes the block rung of the ladder)

## Motion & Animations

_none_

## Tokens

| Region           | Token (TOKENS.md)       |
| ---------------- | ----------------------- |
| rule (cell ring) | `var(--border-default)` |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Visible focus: the group is not focusable; a linked `DocCard` inside it carries its own inset focus ring.
- Keyboard map: none of its own, `Tab` moves through the linked cards in DOM order, which follows the grid's reading order.
- ARIA: no role is added; the group is pure layout, so assistive tech reads the cards as a plain sequence of links.
- Contrast: the frame and the hairline rules are decorative; every readable surface belongs to the cells, which own their contrast.
- Touch target: not applicable; the component itself is not interactive.

## Examples

- Default: two linked cards on the default two-column grid.
- Columns: one comparison file at `columns` 3, this component's single variant axis (the column count), shown at an odd count so the incomplete-last-row behaviour is visible. Justified: the column count is numeric, so one card shows it.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
