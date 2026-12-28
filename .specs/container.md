---
name: container
category: layout
structure: monolithic
status: implemented
spec_version: 3
checksum: 81621e0645581817e7331ff99d762b120b0ada321c538a82278918be0f126f1f
style_seam: true
created: 2026-09-23
last_updated: 2026-12-28
---

# Container — Component Spec

## Purpose

The framed content column: a centered, width-capped block carrying only its two vertical rules, which every section below a hero stacks inside. It is the middle layer of the page language (the hero above it owns the page's top rule, the footer below it owns the bottom, and this column owns the sides) so a page's frame is drawn once, by three components, instead of by every band that happens to need an edge.

## When to use

- Use Container once per marketing page as the framed column below the hero.
- As the container for every band below a `hero`, on a marketing, hub or documentation page.
- Whenever a stack of `module` bricks needs one continuous frame around it.
- For a plain prose column that should sit on the page's own measure, with `padded`.

## When NOT to use

- For the full-bleed band at the top of a page: use `hero`, which is the hero rule.
- For one band inside the column: use `module`, the brick this container stacks.
- For a hairline grid of cells: use `card-grid`, which draws its rules as gaps.
- For a bordered box around arbitrary content: use `registration-frame`.

## Related

- `hero`: the full-bleed opening band above this column; its `border-b` is this column's top edge.
- `module`: the brick stacked inside this column.
- `card-grid`: the hairline cell grid a module's body holds.
- `registration-frame`: the registration frame a module wraps its body in.

## Best practices

- Leave `padded` off for a stack of modules: each brick owns its own padding, and column padding would double it and pull the bricks off the frame.
- Match `maxWidth` to the `hero` above it so the band's content and the column's content open on one vertical.
- Turn `bordered` off only for a column nested inside another frame, where the outer frame already draws the sides.

## Usage

```vue
<script setup>
  import Container from '@aziontech/ui/container'
  import Module from '@aziontech/ui/module'
</script>

<template>
  <Container max-width="site">
    <Module
      :divided="false"
      title="What it does"
      >…</Module
    >
    <Module title="How it works">…</Module>
  </Container>
</template>
```

## Props

| Prop       | Type             | Default | Required | JSDoc                                                                                                |
| ---------- | ---------------- | ------- | -------- | ---------------------------------------------------------------------------------------------------- |
| `maxWidth` | `ContainerWidth` | `'7xl'` | false    | Width the column is capped at; `site` is the marketing measure every band of that page frame shares. |
| `bordered` | `boolean`        | `true`  | false    | Draw the column's two vertical rules.                                                                |
| `padded`   | `boolean`        | `false` | false    | Pad the column itself. Leave off for a stack of modules that own their padding.                      |

## Events

| _none_ | — | — |

## Slots

| Slot      | Scope | Notes                                                  |
| --------- | ----- | ------------------------------------------------------ |
| `default` | —     | The bands stacked inside the column, in reading order. |

## States

- Visual states: `default`
- `data-width` carries the resolved width key
- `data-bordered` present when the vertical rules are drawn
- `data-padded` present when the column pads its own content

## Motion & Animations

_none_

## Tokens

| Region        | Token (TOKENS.md)                               |
| ------------- | ----------------------------------------------- |
| column rule   | `var(--border-default)`                         |
| column inset  | `var(--layout-boundary-inline)`                 |
| column rhythm | `var(--spacing-2xl)`                            |
| width cap     | `var(--container-3xl)` … `var(--container-7xl)` |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Visible focus: not applicable: the column is a container and holds no interactive surface of its own.
- Keyboard map: none: the column is not focusable; `Tab` order is decided entirely by the slotted content.
- ARIA: the root adds no role, so the slotted content's semantics reach the accessibility tree unchanged.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): the rules are non-informational decoration and the slotted content owns its own contrast.
- `motion-reduce:transition-none motion-reduce:transform-none`, not applicable, the component is static.
- Touch target: not applicable, no interactive control.

## Examples

- Default
- Widths: one comparison file rendering the width keys side-by-side (justified: a cap is only legible when two are compared in one view)
- Bordered: the column with its rules off (mutually-exclusive boolean state of the `bordered` prop)
- Padded: the column padding its own content (mutually-exclusive boolean state of the `padded` prop)
- WithModules: use for a marketing page: a stack of `Module` bands, with `Spacer` for the deliberate pauses between them.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
