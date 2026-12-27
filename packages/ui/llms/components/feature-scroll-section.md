---
title: "Feature Scroll Section"
description: "The walkthrough band of a product page: a large section title over one screen per feature."
import: "@aziontech/ui/feature-scroll-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/feature-scroll-section
md_url: https://design.azion.run/components/feature-scroll-section.md
json_url: https://design.azion.run/components/feature-scroll-section.json
---

# Feature Scroll Section

> The walkthrough band of a product page: a large section title over one screen per feature. From the large breakpoint up the features scroll through a sticky stack: the copy advances while the feature's live scene or illustration stays pinned in a framed, textured stage with one small action under each step (a step may pin a one-file code sample instead, for a code-led walkthrough); below it the same features are a three-column grid of media tiles, each with its step's action under it at the large size. It is a page section: the site places it from a `{ _id: 'feature-scroll-section', props }` entry and binds `props` straight onto it, and it composes `module`, `module-header`, `registration-frame`, `card-grid`, `media-tile`, `illustration`, `code-block`, `media-scroll`, `texture`, `button` and the Azion UI scene assets (a `ConsoleMockup` console fragment, most often).

- Import: `import FeatureScrollSection from '@aziontech/ui/feature-scroll-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, site pages (page JSON)
- API as JSON: [feature-scroll-section.json](feature-scroll-section.json)

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Related](#related) · [API](#api) · [Assets](#assets) · [States](#states) · [Accessibility](#accessibility) · [Examples](#examples)

## Usage

```vue
<script setup>
  import FeatureScrollSection from '@aziontech/ui/feature-scroll-section'
</script>

<template>
  <FeatureScrollSection
    eyebrow="Workloads"
    title="Everything a workload does, one screen at a time"
    description="Scroll through the console a workload is run from."
    :items="[
      {
        title: 'Every workload on one list',
        description: 'See each workload with its domain, status and last deployment.',
        scene: { component: 'ConsoleMockup', props: { name: 'workloads-list', width: 600 } },
        action: { label: 'Docs', href: '/docs', trailing: true }
      },
      {
        title: 'Read the deployment topology',
        description: 'The domains, the application and the firewall a workload serves.',
        scene: { component: 'ConsoleMockup', props: { name: 'workload-topology', width: 600 } },
        action: { label: 'Docs', href: '/docs', trailing: true }
      }
    ]"
  />
</template>
```

## When to use

- Use FeatureScrollSection for the product-page walkthrough, one pinned screen (scene or code) per feature.
- To walk through four to six capabilities of one product, each with a picture of its own.
- To walk through capabilities each shown by the file you would write: give each item a `code` sample. It is the code slot of a marketing page: media bands show no code.

## When not to use

- For three reasons with no scroll story: use `feature-tiles-section`.
- In a hand-built SFC that needs its own media slot: use `media-scroll` directly.

## Do

- Four to six items; the stack needs enough steps to earn the scroll.
- Give every item a `scene` or a `code` sample; it is the pinned picture on large screens and the tile media on small ones. On a product page prefer a `scene` naming a `ConsoleMockup` (`{ component: 'ConsoleMockup', props: { name } }`): it shows the console itself. Give a workload screen (`workloads-list`, `workload-topology`, `workload-domains`, `workload-rollout-rows`) `width: 600` so it fills the pinned pane near its true size; at its own 860 design width it shrinks to about two thirds and its table text cannot be read.
- Illustrations are deprecated: a new item takes a `scene` or a `code` sample, and `illustration` stays only for pages that already use one. Describe such a drawing as a picture of the product; only a `ConsoleMockup` scene is the console itself.
- Keep `action` to a short label such as "Docs": it sits under the step copy at the small size.

## Related

- [media-scroll](media-scroll.md): the scroll engine the large layout runs on.
- [media-tile](media-tile.md): the cell the small layout renders each feature with.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `anchor` | `string` | `''` | In-page id set on the band so a `#hash` link can scroll to it. |
| `eyebrow` | `string` | `''` | Eyebrow above the section title. |
| `title` | `string` | `''` | Headline of the band, rendered by the large section title as its `h2`; the band renders no header when empty. |
| `description` | `string` | `''` | Supporting sentence under the headline. |
| `items` | `FeatureScrollSectionItem[]` | `[]` | The features, in order; each is `{ title, description, scene?, code?, illustration?, action? }` where `scene` is `{ component, props? }` naming an Azion UI scene asset (drawn live in the stack, still in the grid), `code` is a one-file sample `{ fileName, code, language?, fileIcon?, copyAriaLabel? }` drawn when no scene is set, `illustration` is a registry name drawn when neither is set, and `action` is `{ label, href, trailing?, target?, variant? }` rendered as a small button under the step, secondary unless `variant` says otherwise. |

## Assets

- Illustrations: every valid name is in [illustrations.md](../foundations/illustrations.md) (MCP `list_assets({ kind: "illustrations" })`). An unknown name renders a "PLACE DESIGN ASSET" placeholder and warns in the console.
- Diagrams: every valid name is in [diagrams.md](../foundations/diagrams.md) (MCP `list_assets({ kind: "diagrams" })`). An unknown name draws nothing.
- Product visuals: every valid name is in [product-visuals.md](../foundations/product-visuals.md) (MCP `list_assets({ kind: "productVisuals" })`). An unknown name renders nothing and warns in the console.
- Scenes: every valid name is in [scenes.md](../foundations/scenes.md) (MCP `list_assets({ kind: "scenes" })`). An unknown scene name in page data draws nothing.
- Backdrops: every valid name is in [backdrops.md](../foundations/backdrops.md) (MCP `list_assets({ kind: "backdrops" })`). An unknown variant falls back to the component default.

## States

- Below the large breakpoint the features render as a three-column grid of media tiles; from it up they render as a `MediaScroll` whose active step is `media-scroll`'s own
- A tile runs its title into the description, so below the large breakpoint a title with no closing punctuation gets a period; the large layout sets the same title as a heading, as written
- Below the large breakpoint the grid holds two columns from `sm`; with an odd count the last tile (`data-wide`) spans both, so the frame never ends on an empty cell. A walkthrough with a `code` sample keeps one column below the large breakpoint, so a code window shows about 60 columns before it scrolls, and every `code` sample drops its own side inset there, so the code window takes the tile's full width.
- The server renders both layouts (CSS shows the right one); once mounted only the layout that matches the width stays in the document, so the band never carries two copies of every scene and illustration
- Empty: when `items` is empty the band renders nothing, not the header, not the frames
- Media: an item's `scene` wins over its `code`, which wins over its `illustration`; a `code` sample is a one-file `code-block` with line numbers, typed in once in the stack and loaded on demand; in the stack the scene receives `active` for the open step only, so a console fragment plays its beat while its step is open and rests on its settled frame otherwise; in the grid every scene is drawn still (`active: false`) in a 20rem window. In the grid a `code` sample opens on a label strip naming its file, which holds the copy button, so the button never covers the first line. A scene name that is not registered draws nothing.

## Accessibility

- Keyboard map: `Tab` reaches each step's action and a code sample's copy button; `Enter` follows it; the stack's own progression is scroll-driven and never traps focus.
- ARIA: the band is a `<section>` named by its title (`aria-label`) when one is set; the step headings are `media-scroll`'s and `media-tile`'s; the texture layer and the pinned illustration are decorative; a scene carries its own semantics (a `ConsoleMockup` is a decorative console picture). A button whose `target` is `_blank` is named by its label followed by the locale's `common.newTab` words, so it says it opens a new tab.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it to walk through a product's features one screen at a time, as the Workloads page does: the product name as overline, the headline and lead over five feature screens, each with its own illustration and a link out to the documentation. From the large breakpoint up the features run through the sticky stack with the illustration pinned; below it they fall into a three-column grid of media tiles. A band with no items renders nothing at all.

File: `examples/feature-scroll-section/default.vue`

### Content

#### Live scenes

Use a `scene` per item to show each feature as a live console fragment: every item names a `ConsoleMockup`, so the pinned stage plays the open step's screen and the small-screen grid shows each one still. An item's `scene` wins over its `illustration`. Each workload screen takes `width: 600`, so it fills the pinned pane near its true size and its table stays readable.

File: `examples/feature-scroll-section/live-scenes.vue`

#### Code

Use `code` per item when each capability is best shown as code, as the Web Apps page does: five capabilities, from deploying with the CLI to querying metrics over GraphQL, each pinning a one-file sample (`{ fileName, code, language?, fileIcon?, copyAriaLabel? }`) with a docs button under the open step. An item's `scene` wins over its `code`, and `code` over its `illustration`. The GraphQL action opens the docs in a new tab (`target: '_blank'`).

File: `examples/feature-scroll-section/code.vue`
