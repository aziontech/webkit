---
title: "Feature Tiles Section"
description: "The reasons band of a marketing page: an optional centered section title over a frame grid of media tiles, each a picture above a short heading and a sentence: a product visual (a `console-mockup` widget, the product'…"
import: "@aziontech/ui/feature-tiles-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/feature-tiles-section
md_url: https://design.azion.run/components/feature-tiles-section.md
json_url: https://design.azion.run/components/feature-tiles-section.json
---

# Feature Tiles Section

> The reasons band of a marketing page: an optional centered section title over a frame grid of media tiles, each a picture above a short heading and a sentence: a product visual (a `console-mockup` widget, the product's console UI drawn from real components, which plays its beat while the pointer is over its tile) or a registry illustration. It is a page section: the site places it from a `{ _id: 'feature-tiles-section', props }` entry and binds `props` straight onto it, and it composes `module`, `module-header`, `registration-frame`, `card-grid`, `media-tile`, `console-mockup` and `illustration`. Illustrations are deprecated, so a new tile takes a `widget`. `variant` picks the layout only: `artwork` is four columns with marks on every corner, `illustrated` is three columns with marks on the bottom rule; the tiles keep the same shape in both.

- Import: `import FeatureTilesSection from '@aziontech/ui/feature-tiles-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [feature-tiles-section.json](feature-tiles-section.json)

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
        illustration: 'branches',
        title: 'Build at AI speed.',
        description: 'Go from commit to a live URL in minutes.'
      },
      {
        illustration: 'personal-tokens',
        title: 'Secure by default.',
        description: 'Every workload runs in its own isolated environment.'
      }
    ]"
  />
</template>
```

## When to use

- Use FeatureTilesSection for a static set of picture tiles.
- To state three or four reasons to buy, each with a picture, under a product or pricing argument.

## When not to use

- For linked use cases or a grid of claims without pictures: use `capability-grid-section`.
- For a scroll-driven walkthrough with one screen per feature: use `feature-scroll-section`.

## Do

- Match the tile count to the variant: four tiles for `artwork`, three for `illustrated`.
- Give a tile its picture as `widget`, a `ConsoleMockup` name (a product fragment reads best at the tile's size); `illustration`, a name of the illustration registry, is the deprecated fallback. A tile without either renders without a picture. `scale` sizes the illustration in its frame and does not apply to a widget.
- Leave `title` empty to drop the header when the band sits under a hero that already states it; set `anchor` when a link above scrolls to the band.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `kind` is now `variant`.

## Related

- [media-tile](media-tile.md): the picture-over-copy cell each tile is rendered with.
- [feature-widgets-section](feature-widgets-section.md): the sibling band whose cells carry an action each.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `'artwork' \| 'illustrated'` | `'artwork'` | Layout of the grid: `artwork` is four columns with marks on every corner, `illustrated` three columns with marks on the bottom rule. |
| `anchor` | `string` | `''` | In-page id set on the band so a `#hash` link can scroll to it. |
| `eyebrow` | `string` | `''` | Eyebrow above the section title. |
| `title` | `string` | `''` | Headline of the band, rendered by the centered section title as its `h2`; the band renders no header when empty. |
| `description` | `string` | `''` | Supporting sentence under the headline. |
| `tiles` | `FeatureTilesSectionTile[]` | `[]` | The tiles rendered as frame cells, in order; each is `{ title, description, widget?, illustration?, scale? }` where `widget` is a `ConsoleMockup` name drawn above the caption, `illustration` a registry name drawn fluid above the caption when there is no widget, and `scale` the illustration's media scale. |

## Assets

- Illustrations: every valid name is in [illustrations.md](../foundations/illustrations.md) (MCP `list_assets({ kind: "illustrations" })`). An unknown name renders a "PLACE DESIGN ASSET" placeholder and warns in the console.
- Product visuals: every valid name is in [product-visuals.md](../foundations/product-visuals.md) (MCP `list_assets({ kind: "productVisuals" })`). An unknown name renders nothing and warns in the console.
- Backdrops: every valid name is in [backdrops.md](../foundations/backdrops.md) (MCP `list_assets({ kind: "backdrops" })`). An unknown variant falls back to the component default.

## States

- Visual states: `default`
- `data-variant` mirrors the `variant` prop and drives the column count and the frame marks
- Empty: when `tiles` is empty the band renders nothing, not the header, not the frame
- The header renders only when `title` is set
- Media precedence per tile: `widget`, then `illustration`; a tile with neither renders without media. In the `artwork` layout the picture is drawn in a 170:128 frame at the tile's width
- A widget plays its beat while the pointer is over its tile (`hover`), and shows its finished state on touch and under reduced motion (owned by `console-mockup`); it draws no collaborator cursor (`cursor` off), so the tile reads as the product screen

## Accessibility

- Keyboard map: none.
- ARIA: the band is a `<section>` named by its title (`aria-label`) when one is set; the headline is the section title's `h2` and each tile's heading is `media-tile`'s; illustrations are decorative and named by the tile's heading; a widget is an inert, `aria-hidden` picture of the console, so the tile's heading and sentence carry its meaning.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use `variant="artwork"` (the default) for the reasons a home page gives: the overline, headline and lead over two picture tiles in the four-column frame, with marks on every corner. A band with no tiles renders nothing at all, and one with no title drops its header.

File: `examples/feature-tiles-section/default.vue`

#### Illustrated

Use `variant="illustrated"` for three reasons under a section that already has its heading: no header, three illustration tiles in the three-column frame with marks on the bottom rule, and an `anchor` for #hash links.

File: `examples/feature-tiles-section/illustrated.vue`

### Content

#### Widgets

Use `widget` for every new tile, since illustrations are deprecated: each of the four tiles draws a product visual, the product's console UI built from real components, and plays its beat while the pointer is over its tile. On touch and under reduced motion it shows its finished state.

File: `examples/feature-tiles-section/widgets.vue`
