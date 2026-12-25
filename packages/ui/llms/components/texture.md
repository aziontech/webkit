---
title: Texture
description: "The one decorative surface every band in the system is painted on: a full-bleed, non-interactive layer that tiles a texture behind whatever sits above it."
import: "@aziontech/ui/texture"
structure: monolithic
stability: ga
url: https://design.azion.run/components/texture
md_url: https://design.azion.run/components/texture.md
json_url: https://design.azion.run/components/texture.json
---

# Texture

> The one decorative surface every band in the system is painted on: a full-bleed, non-interactive layer that tiles a texture behind whatever sits above it. It is a material, not a container: it takes no content and claims no space, so a band composes it into its own backdrop slot and keeps ownership of its layout.

- Import: `import Texture from '@aziontech/ui/texture'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [texture.json](texture.json)

## Usage

```vue
<script setup>
  import Hero from '@aziontech/ui/hero'
  import Texture from '@aziontech/ui/texture'
</script>

<template>
  <Hero variant="screen">
    <template #background>
      <Texture
        variant="dots"
        fade="bottom"
      />
    </template>

    <h1>Anything here sits above the texture.</h1>
  </Hero>
</template>
```

## When to use

- In a band's `background` slot (`hero`), where the opening band needs the site's own lattice under its copy.
- Behind a panel, dropzone or slide that would read as empty at a flat fill.
- Anywhere a surface should look like a technical drawing ground without shipping an image.

## When not to use

- To draw the rules between real content cells: use `registration-frame`, whose rules are structural.
- For the ruled divider between sections: use `spacer`, which composes this layer's `lines` variant and owns that treatment.
- For a meaningful image or diagram: use `illustration`.
- As a wrapper around content. The layer is absolutely positioned and paints only itself; content is a sibling above it, inside the positioned ancestor.

## Do

- Give the layer a positioned ancestor (`relative`) that also clips it; it fills that box and nothing else.
- Keep the texture behind copy, never over it. `dots` is the quiet default; `lines` is quieter still and reads as ruled paper; `dither` and `pixelate` are loud enough to need their ink dropped or their dense end steered away from the words.
- Do not stack two layers at different pitches: that reads as a moiré, not as a texture.
- Quiet a texture with `--texture-ink` rather than with `opacity`, so the ground keeps showing through at full strength.
- Leave it out when the band already sits inside a `registration-frame`; rules plus texture is usually one layer too many.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `kind` is now `variant`.

## Related

- [hero](hero.md): the band whose `background` slot this is composed into.
- [registration-frame](registration-frame.md): structural rules and corner marks, not decoration.
- [spacer](spacer.md): the hatched rhythm band between sections.
- [hero](hero.md): the marketing band that paints this texture behind its own copy.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `'dots' \| 'grid' \| 'lines' \| 'dither' \| 'pixelate' \| 'none'` | `'dots'` | Which texture to paint; `none` renders the layer with no texture at all. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Pitch of the tiling — how far apart the cells sit. |
| `fade` | `'none' \| 'top' \| 'bottom' \| 'left' \| 'right' \| 'edges' \| 'vignette'` | `'none'` | Fades the layer out along an axis so it meets content without a hard edge. |

## Assets

- Backdrops: every valid name is in [backdrops.md](../foundations/backdrops.md) (MCP `list_assets({ kind: "backdrops" })`). An unknown variant falls back to the component default.

## States

- Visual states: `default`
- `data-variant`, `data-size` and `data-fade` mirror their props and drive which texture paints, at what pitch, and how it fades out
- `variant="none"` paints nothing, so a band can switch its texture off without unmounting the layer

- A texture is a backdrop for text only. Never draw a chart, diagram, map, stat or page-JSON content scene on it; the root carries `data-slot="texture"` and hides itself (`display: none`) when its parent holds a `[data-plain-ground]` that is not inside an opaque `[data-opaque]` window. The texture-backdrop check (write time and CI) and the visual texture-backdrop spec enforce it.

## Accessibility

- Keyboard map: none; the layer is `pointer-events-none` and is never in the tab order.
- ARIA: the root carries `aria-hidden="true"`, so no texture is announced and the layer adds no role.
- Pause, Stop, Hide (WCAG 2.2.2): the pixelate waves run once and stop by themselves within 5 seconds, so the layer needs no pause control.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use behind the text of a band, such as a hero or a call to action: `variant="dots"`, the quiet default, at its measured geometry. The layer fills its nearest positioned ancestor, so the box it sits in is what gives it a size.

File: `examples/texture/default.vue`

#### Grid

Use for a band that wants a ruled, technical ground: `variant="grid"` at its measured geometry.

File: `examples/texture/grid.vue`

#### Lines

Use for the quietest ground: `variant="lines"`, fine vertical rules whose transparency is the ink’s own, so each one stays solid edge to edge.

File: `examples/texture/lines.vue`

#### Dither

Use when the ground should thin out across the band: `variant="dither"` ramps its density along an axis.

File: `examples/texture/dither.vue`

#### Pixelate

Use for the loudest ground, the orange floor of a hero: `variant="pixelate"` lights its grid from underneath with two crossing waves.

File: `examples/texture/pixelate.vue`

### Sizes

#### Sizes

The whole scale side by side: `small` and `large` sit one step either side of the measured pitch, `medium` (the default). A size scales the texture whole, so the cell keeps its proportion to the lattice.

File: `examples/texture/sizes.vue`

### Layout

#### Fades

Use when the texture meets copy, so it ends without a hard edge: the layer masks itself toward the bottom, the top, the left, the right, every edge or a vignette. `--texture-fade-start` is where it still holds full ink and `--texture-fade-end` is where it reaches zero, so a band can steer the fade without re-writing the mask.

File: `examples/texture/fades.vue`
