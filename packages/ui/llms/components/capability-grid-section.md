---
title: "Capability Grid Section"
description: "A framed grid of claims or links under an optional section title: each cell is a `FeatureItem` (optional glyph, heading, sentence) with optional bullet points, three or four to a row, and an item with an `href` turns…"
import: "@aziontech/ui/capability-grid-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/capability-grid-section
md_url: https://design.azion.run/components/capability-grid-section.md
json_url: https://design.azion.run/components/capability-grid-section.json
---

# Capability Grid Section

> A framed grid of claims or links under an optional section title: each cell is a `FeatureItem` (optional glyph, heading, sentence) with optional bullet points, three or four to a row, and an item with an `href` turns its heading block (glyph, heading and sentence) into a link to that page. It is the one marketing grid of claims or links: it replaces `'use-case-links'`, `'resource-grid'` and `'content-columns'`. From the design sample's site `CapabilityGridSection`. Use CapabilityGridSection for any grid of claims or links on a marketing page. It has three layouts, set by the items rather than a prop: benefits (every item has an `icon`), resources (every item has an `href` and no icon) and text columns (no icon, no link). Per-item links are optional; icons are all or none.

- Import: `import CapabilityGridSection from '@aziontech/ui/capability-grid-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [capability-grid-section.json](capability-grid-section.json)

## Usage

```vue
<script setup>
  import CapabilityGridSection from '@aziontech/ui/capability-grid-section'
</script>

<template>
  <CapabilityGridSection
    title="Everything an application needs"
    :items="[
      { icon: 'az az-bolt', title: 'Functions', description: 'Run code close to users.' },
      {
        icon: 'az az-database',
        title: 'Storage',
        description: 'Keep objects where they are read.'
      },
      {
        icon: 'az az-shield',
        title: 'Firewall',
        description: 'Stop attacks before they reach you.'
      }
    ]"
  />
</template>
```

## When to use

- A product page listing what the product does, three or six at a time.
- Use cases or resources that each link to their own page, on a hub or landing page: give each item an `href` (and no `icon` for a resource list).
- A bare grid (no title) under a band that already has its heading.

## When not to use

- For capabilities with art: use `FeatureTilesSection` or `BentoGrid`.
- For use cases whose band title sits in the first grid cell with one action: use `CustomerUseCasesSection`.
- For the use cases of a product page, not on product pages; use `CustomerUseCasesSection` with exactly four items. The linked use-case grid belongs on hub and landing pages.
- For cells that each carry their own action or copy button: use `FeatureWidgetsSection`.

## Do

- Three or six items at three columns, four or eight at four, so rows stay full.
- Keep points to three short lines.
- A benefits grid gives every item an `icon`; a resource list or text columns give none. A grid where only some items have an icon is a benefits grid with a gap: it logs a development warning, and the site-composition check (`test/standards/site-composition.test.mjs`) fails it in the shipped page JSON.
- Give either every item an `href` or none, so the grid reads as one kind of cell; do not combine `points` with an `href` (the heading block is the link, so the points would sit outside it).
- Set `titleAlign: 'start'` for a band whose header sits at the start edge (the Partners page's "Why you should be a partner"); the grid keeps its title, so each capability stays an `h3`. Never wrap a bare grid in `Module` to move the title: the capability headings rise to `h2` and the outline breaks.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `actions` was removed: pass the first action as primaryAction and the second as secondaryAction (same { label, href, trailing?, target?, variant? } shape); a third action has no slot, put it in the page instead.
- `kind` is now `variant`.
- `titleKind` is now `titleAlign`.
- `titleVariant` is now `titleAlign`.

## Related

- `FeatureItem`, `CardGrid`, `RegistrationFrame`, `ModuleHeader`: the parts.
- `FeatureTilesSection`: tiles with illustrations.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `eyebrow` | `string` | `''` | Eyebrow above the title. |
| `title` | `string` | `''` | Headline over the grid, rendered as the band `h2`; without it the grid is bare and each capability heading is an `h2`. |
| `description` | `string` | `''` | One or two sentences under the title. |
| `items` | `CapabilityGridSectionItem[]` | `[]` | The capabilities, in order; each is `{ title, description, icon?, points?, href? }`; an item with `href` links its heading block to that page. The band renders nothing when empty. |
| `columns` | `3 \| 4` | `3` | Capabilities per row from the large breakpoint up. |
| `primaryAction` | `CapabilityGridSectionAction` | `undefined` | First button under the section title, `secondary`; `{ label, href, trailing?, target? }`. Shown only with a label and a link. |
| `secondaryAction` | `CapabilityGridSectionAction` | `undefined` | Second button under the section title, `outline`; same shape. Shown only with a label and a link. |
| `anchor` | `string` | `''` | In-page id set on the band so a hash link can target it. |
| `titleAlign` | `'start' \| 'center' \| 'split'` | `'center'` | Layout of the section title: `center` stacks and centers it, `start` stacks it at the start edge, `split` sets the headline and its description in two columns. |

## States

- Renders nothing without items.
- Heading level drops to `h3` under a title and rises to `h2` without one.
- An item with `href` renders its heading as a link that covers the `FeatureItem` block (glyph, heading, sentence), not the cell padding around it.
- Items that mix an `icon` with none log one development warning naming how many lack it; nothing changes in the render.
- `titleAlign` is passed to the section title as its `align`; it has no effect on a bare grid.

## Accessibility

- A `section` named by its title; headings nest under it.
- A button whose `target` is `_blank` is named by its label followed by the locale's `common.newTab` words, so it says it opens a new tab.
- Points are a real list.
- Glyphs are decorative (from `FeatureItem`).
- A linked item is one link named by its heading (from `FeatureItem`), with a visible focus ring around its block.

## Right-to-left

- Icons: none mirrored.
- Keyboard: unchanged.

## Responsive

- One column on phones, two on medium, `columns` from large (from `CardGrid`).
- No horizontal scroll at 320 px.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the band to list a few capabilities, here three in a framed grid under a section title with one action. A grid with no items renders nothing.

File: `examples/capability-grid-section/default.vue`

### Content

#### Points

Use `item.points` when each capability needs detail: four capabilities at four columns, each with two bullet points under its sentence.

File: `examples/capability-grid-section/points.vue`

#### Links

Use `item.href` when each capability has its own page: six use cases with no points, each heading block linking to the use case's page; the title sits at the start edge.

File: `examples/capability-grid-section/links.vue`

### Layout

#### Title start

Use `titleAlign: 'start'` to set the section title at the start edge over the grid; the capabilities stay `h3` under the band's `h2`.

File: `examples/capability-grid-section/title-start.vue`
