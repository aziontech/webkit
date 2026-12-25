---
title: Module
description: "The brick of the page column: a section whose header row is divided from its body by a hairline and which is divided from the module above it by another."
import: "@aziontech/ui/module"
structure: monolithic
stability: ga
url: https://design.azion.run/components/module
md_url: https://design.azion.run/components/module.md
json_url: https://design.azion.run/components/module.json
---

# Module

> The brick of the page column: a section whose header row is divided from its body by a hairline and which is divided from the module above it by another. Stacked inside a `container`, a run of modules reads as one continuous frame, because each module draws only its own top rule and hands its sides to the column. It is where a band's header and a band's content are joined, so no page has to re-draw that join.

- Import: `import Module from '@aziontech/ui/module'`
- Classes on the tag: any class is accepted (style seam: this component is built to be personalized).
- API as JSON: [module.json](module.json)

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

## When to use

- Use Module for each band inside Container.
- For every band stacked inside a `container`.
- Whenever a band needs a header row divided from its content by a rule.
- For a body-only band, by passing no title and no header slot.

## When not to use

- For the full-bleed band at the top of a page: use `hero`.
- For the column the modules stack inside: use `container`.
- For the header alone, with no body: use `module-header`, which this module composes.
- For a hairline grid of cells: use `card-grid` inside this module's body.

## Do

- Pass `divided` as `false` on the first module in a column: its top edge is already the hero's bottom rule, and drawing its own would put two hairlines on one pixel.
- Pass `padded` as `false` when the body is an edge-to-edge `card-grid` or `doc-card-group`, so the grid's rules meet the frame with no gutter. The unpadded body's top and side edges are drawn for it, by the header's bottom rule and the column's two side rules, so a framed part placed directly in it (a `registration-frame`, and the `doc-card-group` built on one) drops its own top and side rules and its top corner marks instead of drawing a second hairline beside them. Its bottom rule stays and closes the body, so pass `divided` as `false` on the module that follows: two modules never stack two rules on one seam.
- Use `title` and `eyebrow` for the ordinary header, and reach for the `header` slot only when the row needs markup the default header cannot express.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `kind` is now `align`; values: `centered` → `center`, `left` → `start`, `horizontal` → `split`.
- `variant` is now `align`.

## Related

- [container](container.md): the framed column this module stacks inside.
- [module-header](module-header.md): the header row this module renders by default.
- [card-grid](card-grid.md): the edge-to-edge cell grid a module's body commonly holds.
- [registration-frame](registration-frame.md): the registration frame a body wraps itself in.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `''` | Headline of the module's header row, rendered as its `h2`. |
| `description` | `string` | `''` | Supporting sentence under the headline. |
| `eyebrow` | `string` | `''` | Short uppercase overline rendered above the headline. |
| `align` | `'start' \| 'center' \| 'split'` | `'start'` | Layout of the default header row. |
| `divided` | `boolean` | `true` | Draw the top rule that divides this module from the one above it. |
| `padded` | `boolean` | `true` | Pad the module's body. Leave off for an edge-to-edge grid that owns its cell padding. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The module's body. |
| `header` | — | Replaces the default header row entirely. |
| `actions` | — | Trailing controls inside the default header row. |

## States

- Visual states: `default`
- `data-align` carries the header layout
- `data-divided` present when the top rule is drawn
- `data-padded` present when the body is padded
- `data-frame-edges` present on the body when it is not padded: the header and the column draw the body's top and side edges, so a `registration-frame` placed directly in it drops its own top and side rules and its top corner marks

## Accessibility

- Keyboard map: none: the module is not focusable; `Tab` order is decided entirely by the slotted content.
- ARIA: the root renders a `section` and adds no role; the header's heading level comes from `module-header`, so a page's headings stay in order.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use for one section of a page: a header row divided from the body by one hairline. `align="start"`, the default, sits the header at the start edge. The header is a `ModuleHeader`, so the module never re-implements that anatomy.

File: `examples/module/default.vue`

### Layout

#### Center

Use `align="center"` for a section that opens a topic, such as a call to start. The layouts differ only in where the copy sits.

File: `examples/module/center.vue`

#### Split

Use `align="split"` when the headline and a longer description should share a row: the description takes its own column.

File: `examples/module/split.vue`

#### Divided

Use `:divided="false"` on the first module under a hero: its top edge belongs to the hero above it, and the second module draws the one rule between them. A shared edge is invisible on a single module, so the stack is what proves the rule is drawn once.

File: `examples/module/divided.vue`

#### Padded

Turn `padded` off when the body is a grid that owns its cell padding, so the body runs edge to edge.

File: `examples/module/padded.vue`
