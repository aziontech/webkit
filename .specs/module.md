---
name: module
category: layout
structure: monolithic
status: implemented
spec_version: 7
checksum: d2902e188ef977147880a3dd0a3fefb31baca0a81a53f3a562e8df035888c073
style_seam: true
created: 2026-09-23
last_updated: 2026-12-28
---

# Module — Component Spec

## Purpose

The brick of the page column: a section whose header row is divided from its body by a hairline and which is divided from the module above it by another. Stacked inside a `container`, a run of modules reads as one continuous frame, because each module draws only its own top rule and hands its sides to the column. It is where a band's header and a band's content are joined, so no page has to re-draw that join.

## When to use

- Use Module for each band inside Container.
- For every band stacked inside a `container`.
- Whenever a band needs a header row divided from its content by a rule.
- For a body-only band, by passing no title and no header slot.

## When NOT to use

- For the full-bleed band at the top of a page: use `hero`.
- For the column the modules stack inside: use `container`.
- For the header alone, with no body: use `module-header`, which this module composes.
- For a hairline grid of cells: use `card-grid` inside this module's body.

## Related

- `container`: the framed column this module stacks inside.
- `module-header`: the header row this module renders by default.
- `card-grid`: the edge-to-edge cell grid a module's body commonly holds.
- `registration-frame`: the registration frame a body wraps itself in.

## Best practices

- Pass `divided` as `false` on the first module in a column: its top edge is already the hero's bottom rule, and drawing its own would put two hairlines on one pixel.
- Pass `padded` as `false` when the body is an edge-to-edge `card-grid` or `doc-card-group`, so the grid's rules meet the frame with no gutter. The unpadded body's top and side edges are drawn for it, by the header's bottom rule and the column's two side rules, so a framed part placed directly in it (a `registration-frame`, and the `doc-card-group` built on one) drops its own top and side rules and its top corner marks instead of drawing a second hairline beside them. Its bottom rule stays and closes the body, so pass `divided` as `false` on the module that follows: two modules never stack two rules on one seam.
- Use `title` and `eyebrow` for the ordinary header, and reach for the `header` slot only when the row needs markup the default header cannot express.

## Usage

```vue
<script setup>
  import Module from '@aziontech/ui/module'
</script>

<template>
  <Module
    :divided="false"
    eyebrow="Platform"
    title="Build, run, and protect applications"
  >
    <p>Everything the band has to say.</p>
  </Module>
</template>
```

## Props

| Prop          | Type          | Default   | Required | JSDoc                                                                                 |
| ------------- | ------------- | --------- | -------- | ------------------------------------------------------------------------------------- |
| `title`       | `string`      | `''`      | false    | Headline of the module's header row, rendered as its `h2`.                            |
| `description` | `string`      | `''`      | false    | Supporting sentence under the headline.                                               |
| `eyebrow`     | `string`      | `''`      | false    | Short uppercase overline rendered above the headline.                                 |
| `align`       | `ModuleAlign` | `'start'` | false    | Layout of the default header row.                                                     |
| `divided`     | `boolean`     | `true`    | false    | Draw the top rule that divides this module from the one above it.                     |
| `padded`      | `boolean`     | `true`    | false    | Pad the module's body. Leave off for an edge-to-edge grid that owns its cell padding. |

## Events

| _none_ | — | — |

## Slots

| Slot      | Scope | Notes                                            |
| --------- | ----- | ------------------------------------------------ |
| `default` | —     | The module's body.                               |
| `header`  | —     | Replaces the default header row entirely.        |
| `actions` | —     | Trailing controls inside the default header row. |

## States

- Visual states: `default`
- `data-align` carries the header layout
- `data-divided` present when the top rule is drawn
- `data-padded` present when the body is padded
- `data-frame-edges` present on the body when it is not padded: the header and the column draw the body's top and side edges, so a `registration-frame` placed directly in it drops its own top and side rules and its top corner marks

## Motion & Animations

_none_

## Tokens

| Region       | Token (TOKENS.md)       |
| ------------ | ----------------------- |
| module rule  | `var(--border-default)` |
| body padding | `var(--spacing-xl)`     |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Visible focus: not applicable: the module is a container; controls composed into it keep their own focus ring.
- Keyboard map: none: the module is not focusable; `Tab` order is decided entirely by the slotted content.
- ARIA: the root renders a `section` and adds no role; the header's heading level comes from `module-header`, so a page's headings stay in order.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): the rules are non-informational decoration and the header and body own their own contrast.
- `motion-reduce:transition-none motion-reduce:transform-none`, not applicable, the component is static.
- Touch target: not applicable, no interactive control of its own.

## Examples

- Default
- Center, Split: one example per remaining `align` value (the default is `start`); the layouts differ only in where the copy sits.
- Divided: a stack of two modules with the first undivided (justified: a shared edge is invisible on a single module, and the example is what proves the rule is drawn once)
- Padded: the module with an edge-to-edge body (mutually-exclusive boolean state of the `padded` prop)

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
