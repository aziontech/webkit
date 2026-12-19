---
title: Backdrop
description: "The decorative backdrop a site, hub or docs band stands on, for a `Hero` `background` slot or any band with `relative overflow-hidden`: `globe` hangs half a globe past the page's inline-end rule over the dot lattice,…"
import: "@aziontech/ui/backdrop"
structure: monolithic
stability: ga
url: https://design.azion.run/components/backdrop
md_url: https://design.azion.run/components/backdrop.md
json_url: https://design.azion.run/components/backdrop.json
---

# Backdrop

> The decorative backdrop a site, hub or docs band stands on, for a `Hero` `background` slot or any band with `relative overflow-hidden`: `globe` hangs half a globe past the page's inline-end rule over the dot lattice, `map` insets the world map beside the copy, `network` lays the map full bleed with its data centers lit, the sample's `MapMesh` traffic crossing between them (`NetworkMap` `traffic`: arcs and packets, the arcs alone as the still frame under reduced motion) and a scrim over the copy column.

- Import: `import Backdrop from '@aziontech/ui/backdrop'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [backdrop.json](backdrop.json)

From the design sample's `shared/ui/banners` (GlobeBanner, MapBanner, NetworkBanner), drawn with Azion UI's own `NetworkMap` (`projection="globe"` for the globe) so there is one map and one globe in the system. The inventory's "`Banner` `art` variants" became this sibling component, `backdrop`: `Banner` is an announcement band with its own surfaces, and a backdrop layer is a different thing.

## Usage

```vue
<script setup>
  import Backdrop from '@aziontech/ui/backdrop'
  import Hero from '@aziontech/ui/hero-root'
  import HeroTitle from '@aziontech/ui/hero-title'
</script>

<template>
  <Hero
    variant="band"
    max-width="site"
  >
    <template #background>
      <Backdrop variant="network" />
    </template>
    <HeroTitle title="Close to every user" />
  </Hero>
</template>
```

## When to use

- Behind the opening band of a landing, the hub or the docs home.

## When not to use

- As content: it is `aria-hidden` and says nothing.
- Behind dense text or a form.
- For a plain texture: use `Texture`.

## Do

- One backdrop per page.
- Keep the copy at the inline start: every art is washed toward it.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `art` is now `variant`.
- `kind` is now `variant`.

## Related

- `Hero`: the `background` slot it fills.
- `NetworkMap`: what it draws, flat or as a globe.
- `Texture`: the dot lattice.
- `Banner`: the announcement band (unrelated surface).

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `'globe' \| 'map' \| 'network'` | `'map'` | Which backdrop to draw: `globe`, `map` or `network`. |
| `animated` | `boolean` | `true` | Spins the globe or pulses the data centers; a still frame when false or under reduced motion. |

## Assets

- Backdrops: every valid name is in [backdrops.md](../foundations/backdrops.md) (MCP `list_assets({ kind: "backdrops" })`). An unknown variant falls back to the component default.

## States

- `data-variant` mirrors the backdrop drawn.

## Accessibility

- `aria-hidden="true"` and `pointer-events-none`: never announced, never in the way of a click.
- The fades mask the art out of the copy column, so the copy sits on the plain canvas.

## Right-to-left

- The globe hangs off the inline-end rule and the washes run from the inline start in both directions (`rtl:` variants).
- Keyboard: not focusable.

## Responsive

- The globe is sized off the band height (a size container on the backdrop) and capped by `150vw` and `--container-5xl`.
- The map takes the full width below medium and the inline-end three fifths from medium.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use `map`, the default, in a hero's `background` slot when the copy should stand beside the world map: the map is inset beside the copy and washed toward the copy and into the canvas below. The three backdrops come from the design sample's banners; each is decorative and holds a still frame under reduced motion.

File: `examples/backdrop/default.vue`

#### Globe

Use `globe` for a band about reach: half a globe hangs past the page's inline-end rule over the dot lattice.

File: `examples/backdrop/globe.vue`

#### Network

Use `network` for a band about the network itself: the map lies full bleed with its data centers lit, and a scrim sits over the copy column so the text stays readable.

File: `examples/backdrop/network.vue`
