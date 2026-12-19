---
title: Container
description: "The framed content column: a centered, width-capped block carrying only its two vertical rules, which every section below a hero stacks inside."
import: "@aziontech/ui/container"
structure: monolithic
stability: ga
url: https://design.azion.run/components/container
md_url: https://design.azion.run/components/container.md
json_url: https://design.azion.run/components/container.json
---

# Container

> The framed content column: a centered, width-capped block carrying only its two vertical rules, which every section below a hero stacks inside. It is the middle layer of the page language (the hero above it owns the page's top rule, the footer below it owns the bottom, and this column owns the sides) so a page's frame is drawn once, by three components, instead of by every band that happens to need an edge.

- Import: `import Container from '@aziontech/ui/container'`
- Classes on the tag: any class is accepted (style seam: this component is built to be personalized).
- API as JSON: [container.json](container.json)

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

## When to use

- Use Container once per marketing page as the framed column below the hero.
- As the container for every band below a `hero`, on a marketing, hub or documentation page.
- Whenever a stack of `module` bricks needs one continuous frame around it.
- For a plain prose column that should sit on the page's own measure, with `padded`.

## When not to use

- For the full-bleed band at the top of a page: use `hero`, which is the hero rule.
- For one band inside the column: use `module`, the brick this container stacks.
- For a hairline grid of cells: use `card-grid`, which draws its rules as gaps.
- For a bordered box around arbitrary content: use `registration-frame`.

## Do

- Leave `padded` off for a stack of modules: each brick owns its own padding, and column padding would double it and pull the bricks off the frame.
- Match `maxWidth` to the `hero` above it so the band's content and the column's content open on one vertical.
- Turn `bordered` off only for a column nested inside another frame, where the outer frame already draws the sides.

## Related

- [hero](hero.md): the full-bleed opening band above this column; its `border-b` is this column's top edge.
- [module](module.md): the brick stacked inside this column.
- [card-grid](card-grid.md): the hairline cell grid a module's body holds.
- [registration-frame](registration-frame.md): the registration frame a module wraps its body in.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `maxWidth` | `'3xl' \| '4xl' \| '5xl' \| '6xl' \| '7xl' \| 'site'` | `'7xl'` | Width the column is capped at; `site` is the marketing measure every band of that page frame shares. |
| `bordered` | `boolean` | `true` | Draw the column's two vertical rules. |
| `padded` | `boolean` | `false` | Pad the column itself. Leave off for a stack of modules that own their padding. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The bands stacked inside the column, in reading order. |

## States

- Visual states: `default`
- `data-width` carries the resolved width key
- `data-bordered` present when the vertical rules are drawn
- `data-padded` present when the column pads its own content

## Accessibility

- Keyboard map: none: the column is not focusable; `Tab` order is decided entirely by the slotted content.
- ARIA: the root adds no role, so the slotted content's semantics reach the accessibility tree unchanged.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use as the page frame for stacked bands. Here two of them sit inside the column: the column draws the vertical rules and each band draws only its own horizontal ones, so no line is doubled.

File: `examples/container/default.vue`

### Sizes

#### Widths

Pick `max-width` by comparing the caps side by side: `4xl`, `6xl` and `site`, the marketing measure every band of that page frame shares. A width only reads against another.

File: `examples/container/widths.vue`

### Layout

#### Bordered

Turn `bordered` off when the column sits inside another frame; it then hands its sides to the frame that encloses it.

File: `examples/container/bordered.vue`

#### Padded

Turn `padded` on for a prose column with no modules, so the column gets its own inset.

File: `examples/container/padded.vue`

### Compositions

#### With modules

Use for a marketing page: a stack of `Module` bands, with `Spacer` for the deliberate pauses between them. The column stays `:padded="false"` (the default) because each module already owns its inset; turning both on doubles the padding. The first module passes `:divided="false"` because its top edge is already drawn by the hero or the frame above it; every later one draws the seam above it, so a page never shows two hairlines on the same pixel. The last module sets `:padded="false"` so its grid runs to the column's rules and pads its own cells.

File: `examples/container/with-modules.vue`
