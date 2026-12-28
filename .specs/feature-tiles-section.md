---
name: feature-tiles-section
category: section
structure: monolithic
status: implemented
spec_version: 7
created: 2026-11-04
last_updated: 2026-12-28
checksum: 70830e75f716a2e88fcf593aa90ae220df917f5872d3a0d3dd7a250ff99268ca
---

# FeatureTilesSection — Component Spec

## Purpose

The reasons band of a marketing page: an optional centered section title over a frame grid of media tiles, each a picture above a short heading and a sentence: a product visual (a `console-mockup` widget, the product's console UI drawn from real components, which plays its beat while the pointer is over its tile) or a registry illustration. It is a page section: the site places it from a `{ _id: 'feature-tiles-section', props }` entry and binds `props` straight onto it, and it composes `module`, `module-header`, `registration-frame`, `card-grid`, `media-tile`, `console-mockup` and `illustration`. Illustrations are deprecated, so a new tile takes a `widget`. `variant` picks the layout only: `artwork` is four columns with marks on every corner, `illustrated` is three columns with marks on the bottom rule; the tiles keep the same shape in both.

## When to use

- Use FeatureTilesSection for a static set of picture tiles.
- To state three or four reasons to buy, each with a picture, under a product or pricing argument.

## When NOT to use

- For linked use cases or a grid of claims without pictures: use `capability-grid-section`.
- For a scroll-driven walkthrough with one screen per feature: use `feature-scroll-section`.

## Related

- `media-tile`: the picture-over-copy cell each tile is rendered with.
- `feature-widgets-section`: the sibling band whose cells carry an action each.

## Best practices

- Match the tile count to the variant: four tiles for `artwork`, three for `illustrated`.
- Give a tile its picture as `widget`, a `ConsoleMockup` name (a product fragment reads best at the tile's size); `illustration`, a name of the illustration registry, is the deprecated fallback. A tile without either renders without a picture. `scale` sizes the illustration in its frame and does not apply to a widget.
- Leave `title` empty to drop the header when the band sits under a hero that already states it; set `anchor` when a link above scrolls to the band.

## Usage

```vue
<script setup>
  import FeatureTilesSection from '@aziontech/ui/feature-tiles-section'
</script>

<template>
  <FeatureTilesSection
    variant="artwork"
    eyebrow="Why Azion"
    title="From commit to live traffic, on one platform"
    description="Build, ship, and run an application on the same platform that serves it."
    :tiles="[
      {
        widget: 'workload-deploy',
        title: 'Build at AI speed.',
        description: 'Go from commit to a live URL in minutes.'
      },
      {
        widget: 'waf-threat',
        title: 'Secure by default.',
        description: 'Every workload runs in its own isolated environment.'
      }
    ]"
  />
</template>
```

## Props

| Prop          | Type                         | Default     | Required | JSDoc                                                                                                                                                                                                                                                                                                             |
| ------------- | ---------------------------- | ----------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `variant`     | `FeatureTilesSectionVariant` | `'artwork'` | false    | Layout of the grid: `artwork` is four columns with marks on every corner, `illustrated` three columns with marks on the bottom rule.                                                                                                                                                                              |
| `anchor`      | `string`                     | `''`        | false    | In-page id set on the band so a `#hash` link can scroll to it.                                                                                                                                                                                                                                                    |
| `eyebrow`     | `string`                     | `''`        | false    | Eyebrow above the section title.                                                                                                                                                                                                                                                                                  |
| `title`       | `string`                     | `''`        | false    | Headline of the band, rendered by the centered section title as its `h2`; the band renders no header when empty.                                                                                                                                                                                                  |
| `description` | `string`                     | `''`        | false    | Supporting sentence under the headline.                                                                                                                                                                                                                                                                           |
| `tiles`       | `FeatureTilesSectionTile[]`  | `[]`        | false    | The tiles rendered as frame cells, in order; each is `{ title, description, widget?, illustration?, scale? }` where `widget` is a `ConsoleMockup` name drawn above the caption, `illustration` a registry name drawn fluid above the caption when there is no widget, and `scale` the illustration's media scale. |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`
- `data-variant` mirrors the `variant` prop and drives the column count and the frame marks
- Empty: when `tiles` is empty the band renders nothing, not the header, not the frame
- The header renders only when `title` is set
- Media precedence per tile: `widget`, then `illustration`; a tile with neither renders without media. In the `artwork` layout the picture is drawn in a 170:128 frame at the tile's width
- A widget plays its beat while the pointer is over its tile (`hover`), and shows its finished state on touch and under reduced motion (owned by `console-mockup`); it draws no collaborator cursor (`cursor` off), so the tile reads as the product screen

## Motion & Animations

_none_ of its own: a tile's widget plays the beat `console-mockup` owns, with that component's reduced-motion fallback.

## Tokens

| Region                | Token (TOKENS.md)       |
| --------------------- | ----------------------- |
| cell fill             | `var(--bg-canvas)`      |
| frame rules and marks | `var(--border-default)` |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Visible focus: nothing in the band is interactive.
- Keyboard map: none.
- ARIA: the band is a `<section>` named by its title (`aria-label`) when one is set; the headline is the section title's `h2` and each tile's heading is `media-tile`'s; illustrations are decorative and named by the tile's heading; a widget is an inert, `aria-hidden` picture of the console, so the tile's heading and sentence carry its meaning.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): owned by `module-header` and `media-tile`.
- `motion-reduce:transition-none motion-reduce:transform-none`: the band adds no motion; a widget's beat belongs to `console-mockup`, which holds its finished state under reduced motion.
- Touch target: not applicable, nothing is interactive.

## Examples

- Default: `variant="artwork"`, the header over two picture tiles.
- Illustrated: `variant="illustrated"`, three illustration tiles with no header and an `anchor`. One card per variant, because each layout is a different band a reader copies.
- Widgets: four tiles drawn with product visuals (`widget`), the pictures new tiles take now that illustrations are deprecated (justified: `widget` is a render path the default does not reach).

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
