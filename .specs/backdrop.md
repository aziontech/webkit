---
name: backdrop
category: marketing
structure: monolithic
status: implemented
spec_version: 9
template: 2
checksum: 1c0e2f8b480ef789b28f3d0d0a2ad4635220c3e38f0378d9ac2251914202c5e9
created: 2026-11-11
last_updated: 2026-12-28
---

# Backdrop — Component Spec

## Purpose

The decorative backdrop a site, hub or docs band stands on, for a `Hero` `background` slot or any band with `relative overflow-hidden`: `globe` hangs half a globe past the page's inline-end rule over the dot lattice, `map` insets the world map beside the copy, `network` lays the map full bleed with its data centers lit, traffic crossing between them (`NetworkMap` `traffic`: arcs and packets, the arcs alone as the still frame under reduced motion) and a scrim over the copy column. All three are drawn with `NetworkMap` (`projection="globe"` for the globe), so there is one map and one globe in the system. `Banner` is an announcement band with its own surfaces; a backdrop is only the layer behind a band's copy.

## When to use

- Behind the opening band of a landing, the hub or the docs home.

## When NOT to use

- As content: it is `aria-hidden` and says nothing.
- Behind dense text or a form.
- For a plain texture: use `Texture`.

## Related

- `Hero`: the `background` slot it fills.
- `NetworkMap`: what it draws, flat or as a globe.
- `Texture`: the dot lattice.
- `Banner`: the announcement band (unrelated surface).

## Best practices

- One backdrop per page.
- Keep the copy at the inline start: every art is washed toward it.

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

## Props

| Prop       | Type              | Default | Required | JSDoc                                                                                         |
| ---------- | ----------------- | ------- | -------- | --------------------------------------------------------------------------------------------- |
| `variant`  | `BackdropVariant` | `'map'` | false    | Which backdrop to draw: `globe`, `map` or `network`.                                          |
| `animated` | `boolean`         | `true`  | false    | Spins the globe or pulses the data centers; a still frame when false or under reduced motion. |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- `data-variant` mirrors the backdrop drawn.

## Motion & Animations

From `NetworkMap`: as a globe, one easing turn into place that stops by itself within five seconds; its data center pulse; none under reduced motion.

## Tokens

| Region        | Token (TOKENS.md)                                                                                                                          |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| fades         | alpha masks on the art (`mask-image` + `mask-composite: intersect`), never a canvas-coloured wash, so no banding shows on the light canvas |
| lattice       | From `Texture`                                                                                                                             |
| map and globe | From `NetworkMap` (`--text-default` / `--text-muted`, `--primary`)                                                                         |
| globe width   | `var(--container-5xl)`, `var(--layout-measure-site)`; sized off the band height through a size container (`100cqh`)                        |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- `aria-hidden="true"` and `pointer-events-none`: never announced, never in the way of a click.
- The fades mask the art out of the copy column, so the copy sits on the plain canvas.

## Internationalization

- Built-in strings: none.

## Right-to-left

- The globe hangs off the inline-end rule and the washes run from the inline start in both directions (`rtl:` variants).
- Keyboard: not focusable.

## Responsive

- The globe is sized off the band height (a size container on the backdrop) and capped by `150vw` and `--container-5xl`.
- The map takes the full width below medium and the inline-end three fifths from medium.

## Performance

- Bundle budget: the `backdrop` entry in `.size-limit.json` (NetworkMap and its data included).
- The globe and the maps draw to a canvas; with `animated` the globe turns into place once in view and everything settles within five seconds (from `NetworkMap`).

## Examples

- Default: `map` behind a hero.
- Globe: `globe` behind a hero.
- Network: `network` behind a hero.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
