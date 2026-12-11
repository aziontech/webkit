# Feature Tiles Section

> The reasons band of a marketing page: an optional centered section title over a frame grid of media tiles, each a picture above a short heading and a sentence: a product visual (a `console-mockup` widget, the product's console UI drawn from real components, which plays its beat while the pointer is over its tile) or a registry illustration. It is a page section (the site places it from a `{ _id: 'feature-tiles-section', props }` entry and binds `props` straight onto it) and it composes `module`, `module-header`, `registration-frame`, `card-grid`, `media-tile`, `console-mockup` and `illustration`. Illustrations are deprecated, so a new tile takes a `widget`. `variant` picks the layout only: `artwork` is four columns with marks on every corner, `illustrated` is three columns with marks on the bottom rule; the tiles keep the same shape in both.

- Import: `import FeatureTilesSection from '@aziontech/ui/feature-tiles-section'`
- Category: section · Surface: site · Structure: monolithic
- API as JSON: [feature-tiles-section.json](feature-tiles-section.json)

## When to use

- Use FeatureTilesSection for a static set of picture tiles.
- To state three or four reasons to buy, each with a picture, under a product or pricing argument.

## Do

- Match the tile count to the variant: four tiles for `artwork`, three for `illustrated`.
- Give a tile its picture as `widget`, a `ConsoleMockup` name (a product fragment reads best at the tile's size); `illustration`, a name of the illustration registry, is the deprecated fallback. A tile without either renders without a picture. `scale` sizes the illustration in its frame and does not apply to a widget.
- Leave `title` empty to drop the header when the band sits under a hero that already states it; set `anchor` when a link above scrolls to the band.

## Don’t

- For linked use cases or a grid of claims without pictures: use `capability-grid-section`.
- For a scroll-driven walkthrough with one screen per feature: use `feature-scroll-section`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [media-tile](media-tile.md): the picture-over-copy cell each tile is rendered with.
- [feature-widgets-section](feature-widgets-section.md): the sibling band whose cells carry an action each.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `variant` | `FeatureTilesSectionVariant` | `'artwork'` | false | Layout of the grid: `artwork` is four columns with marks on every corner, `illustrated` three columns with marks on the bottom rule. |
| `anchor` | `string` | `''` | false | In-page id set on the band so a `#hash` link can scroll to it. |
| `eyebrow` | `string` | `''` | false | Eyebrow above the section title. |
| `title` | `string` | `''` | false | Headline of the band, rendered by the centered section title as its `h2`; the band renders no header when empty. |
| `description` | `string` | `''` | false | Supporting sentence under the headline. |
| `tiles` | `FeatureTilesSectionTile[]` | `[]` | false | The tiles rendered as frame cells, in order; each is `{ title, description, widget?, illustration?, scale? }` where `widget` is a `ConsoleMockup` name drawn above the caption, `illustration` a registry name drawn fluid above the caption when there is no widget, and `scale` the illustration's media scale. |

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

- Visible focus: nothing in the band is interactive.
- Keyboard map: none.
- ARIA: the band is a `<section>` named by its title (`aria-label`) when one is set; the headline is the section title's `h2` and each tile's heading is `media-tile`'s; illustrations are decorative and named by the tile's heading; a widget is an inert, `aria-hidden` picture of the console, so the tile's heading and sentence carry its meaning.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): owned by `module-header` and `media-tile`.
- `motion-reduce:transition-none motion-reduce:transform-none`: the band adds no motion; a widget's beat belongs to `console-mockup`, which holds its finished state under reduced motion.
- Touch target ≥40×40 px, not applicable, nothing is interactive.

## Examples

### Default

```vue
<script setup>
  import FeatureTilesSection from '@aziontech/ui/feature-tiles-section'
</script>

<template>
  <FeatureTilesSection
    variant="artwork"
    eyebrow="Why Azion"
    title="From commit to live traffic, on one platform"
    description="Build, ship, and run an application on the same platform that serves it — one place to deploy from, one place to watch it from."
    :tiles="[
      {
        illustration: 'branches',
        title: 'Build at AI speed.',
        description:
          'Go from commit to a live URL in minutes. Test on a preview, promote when you are ready, and roll back without a rebuild.'
      },
      {
        illustration: 'personal-tokens',
        title: 'Secure by default.',
        description:
          'Every workload runs in its own isolated environment, with WAF, rate limits, and leading compliance practices. No configuration required.'
      }
    ]"
  />
</template>
```

### Variants

```vue
<script setup>
  import FeatureTilesSection from '@aziontech/ui/feature-tiles-section'
</script>

<template>
  <div class="flex flex-col gap-(--spacing-xl)">
    <FeatureTilesSection
      variant="artwork"
      eyebrow="Why Azion"
      title="From commit to live traffic, on one platform"
      description="Build, ship, and run an application on the same platform that serves it — one place to deploy from, one place to watch it from."
      :tiles="[
        {
          illustration: 'branches',
          title: 'Build at AI speed.',
          description:
            'Go from commit to a live URL in minutes. Test on a preview, promote when you are ready, and roll back without a rebuild.'
        },
        {
          illustration: 'personal-tokens',
          title: 'Secure by default.',
          description:
            'Every workload runs in its own isolated environment, with WAF, rate limits, and leading compliance practices. No configuration required.'
        }
      ]"
    />
    <FeatureTilesSection
      variant="illustrated"
      anchor="why-pricing"
      :tiles="[
        {
          illustration: 'no-idle-no-waste',
          scale: 0.7,
          title: 'No idle. No waste',
          description:
            'Azion bills for actual consumption. You pay for what your applications use, not for infrastructure sitting idle waiting for demand.'
        },
        {
          illustration: 'traffic-and-cost-bar-chart',
          scale: 1,
          title: 'Stay in control',
          description:
            'Scale without losing control of your bill. Track consumption, set spending limits, and keep costs predictable as your applications grow.'
        },
        {
          illustration: 'chat-and-headset-tiles',
          scale: 0.8,
          title: 'White-glove when it matters',
          description:
            'Self-service when you want it, experts when you need them. Azion specialists and partners help you build, migrate, optimize, and scale.'
        }
      ]"
    />
  </div>
</template>
```

### Widgets

```vue
<script setup>
  import FeatureTilesSection from '@aziontech/ui/feature-tiles-section'
</script>

<template>
  <FeatureTilesSection
    variant="artwork"
    eyebrow="Why Azion"
    title="From commit to observability, on one platform"
    description="Build, ship, and run an application on the same platform that serves it."
    :tiles="[
      {
        widget: 'workload-deploy',
        title: 'Build at AI speed.',
        description: 'Go from commit to a live URL in minutes, and roll back without a rebuild.'
      },
      {
        widget: 'waf-threat',
        title: 'Secure by default.',
        description:
          'Every workload runs isolated, with WAF and rate limits from the first request.'
      },
      {
        widget: 'load-balancer-origins',
        title: 'No ops required.',
        description: 'Traffic fails over between origins on its own, with no servers to manage.'
      },
      {
        widget: 'real-time-metrics-panel',
        title: 'Faster and more efficient workloads.',
        description: 'Watch latency and errors drop as requests are served close to users.'
      }
    ]"
  />
</template>
```
