---
name: capability-grid-section
category: section
structure: monolithic
status: implemented
spec_version: 15
template: 2
checksum: 9b25c3ed25088e53335c7b84f6350520489819e12b44830ba4c7933135b2afb8
created: 2026-11-11
last_updated: 2026-12-28
---

# CapabilityGridSection — Component Spec

## Purpose

A framed grid of claims or links under an optional section title: each cell is a `FeatureItem` (optional glyph, heading, sentence) with optional bullet points, three or four to a row, and an item with an `href` turns its heading block (glyph, heading and sentence) into a link to that page. It is the one marketing grid of claims or links: it replaces `'use-case-links'`, `'resource-grid'` and `'content-columns'`.

Use CapabilityGridSection for any grid of claims or links on a marketing page. It has three layouts, set by the items rather than a prop: benefits (every item has an `icon`), resources (every item has an `href` and no icon) and text columns (no icon, no link). Per-item links are optional; icons are all or none.

## When to use

- A product page listing what the product does, three or six at a time.
- Use cases or resources that each link to their own page, on a hub or landing page: give each item an `href` (and no `icon` for a resource list).
- A bare grid (no title) under a band that already has its heading.

## When NOT to use

- For capabilities with art: use `FeatureTilesSection` or `BentoGrid`.
- For use cases whose band title sits in the first grid cell with one action: use `CustomerUseCasesSection`.
- For the use cases of a product page, not on product pages; use `CustomerUseCasesSection` with exactly four items. The linked use-case grid belongs on hub and landing pages.
- For cells that each carry their own action or copy button: use `FeatureWidgetsSection`.

## Related

- `FeatureItem`, `CardGrid`, `RegistrationFrame`, `ModuleHeader`: the parts.
- `FeatureTilesSection`: tiles with illustrations.

## Best practices

- Three or six items at three columns, four or eight at four, so rows stay full.
- Keep points to three short lines.
- A benefits grid gives every item an `icon`; a resource list or text columns give none. A grid where only some items have an icon is a benefits grid with a gap: it logs a development warning, and the site-composition check (`test/standards/site-composition.test.mjs`) fails it in the shipped page JSON.
- Give either every item an `href` or none, so the grid reads as one kind of cell; do not combine `points` with an `href` (the heading block is the link, so the points would sit outside it).
- Set `titleAlign: 'start'` for a band whose header sits at the start edge (the Partners page's "Why you should be a partner"); the grid keeps its title, so each capability stays an `h3`. Never wrap a bare grid in `Module` to move the title: the capability headings rise to `h2` and the outline breaks.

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

## Props

| Prop              | Type                           | Default     | Required | JSDoc                                                                                                                                                                               |
| ----------------- | ------------------------------ | ----------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `eyebrow`         | `string`                       | `''`        | false    | Eyebrow above the title.                                                                                                                                                            |
| `title`           | `string`                       | `''`        | false    | Headline over the grid, rendered as the band `h2`; without it the grid is bare and each capability heading is an `h2`.                                                              |
| `description`     | `string`                       | `''`        | false    | One or two sentences under the title.                                                                                                                                               |
| `items`           | `CapabilityGridSectionItem[]`  | `[]`        | false    | The capabilities, in order; each is `{ title, description, icon?, points?, href? }`; an item with `href` links its heading block to that page. The band renders nothing when empty. |
| `columns`         | `CapabilityGridSectionColumns` | `3`         | false    | Capabilities per row from the large breakpoint up.                                                                                                                                  |
| `primaryAction`   | `CapabilityGridSectionAction`  | `undefined` | false    | First button under the section title, `secondary`; `{ label, href, trailing?, target? }`. Shown only with a label and a link.                                                       |
| `secondaryAction` | `CapabilityGridSectionAction`  | `undefined` | false    | Second button under the section title, `outline`; same shape. Shown only with a label and a link.                                                                                   |
| `anchor`          | `string`                       | `''`        | false    | In-page id set on the band so a hash link can target it.                                                                                                                            |
| `titleAlign`      | `ModuleHeaderAlign`            | `'center'`  | false    | Layout of the section title: `center` stacks and centers it, `start` stacks it at the start edge, `split` sets the headline and its description in two columns.                     |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Renders nothing without items.
- Heading level drops to `h3` under a title and rises to `h2` without one.
- An item with `href` renders its heading as a link that covers the `FeatureItem` block (glyph, heading, sentence), not the cell padding around it.
- Items that mix an `icon` with none log one development warning naming how many lack it; nothing changes in the render.
- `titleAlign` is passed to the section title as its `align`; it has no effect on a bare grid.

## Motion & Animations

_none_

## Tokens

| Region  | Token (TOKENS.md)                                                 |
| ------- | ----------------------------------------------------------------- |
| frame   | From `RegistrationFrame` and `CardGrid` (`var(--border-default)`) |
| cell    | `var(--bg-canvas)` (`CardGridCell variant="canvas"`)              |
| points  | `.text-body-md`, `var(--text-muted)`                              |
| spacing | `var(--spacing-sm)`, `var(--spacing-xs)`, `var(--spacing-md)`     |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- A `section` named by its title; headings nest under it.
- A button whose `target` is `_blank` is named by its label followed by the locale's `common.newTab` words, so it says it opens a new tab.
- Points are a real list.
- Glyphs are decorative (from `FeatureItem`).
- A linked item is one link named by its heading (from `FeatureItem`), with a visible focus ring around its block.

## Internationalization

- Built-in strings: none. Every visible string is marketing copy and arrives through props, so the page supplies it in its own language.

## Right-to-left

- Layout: logical utilities only (`ps-*`, `border-e`, `ms-*`).
- Icons: none mirrored.
- Keyboard: unchanged.

## Responsive

- One column on phones, two on medium, `columns` from large (from `CardGrid`).
- No horizontal scroll at 320 px.

## Performance

- Bundle budget: the `capability-grid-section` entry in `.size-limit.json`.
- Heavy parts: none.

## Examples

- Default: three capabilities with a title and an action.
- Points: four capabilities with bullet points at four columns.
- TitleStart: `titleAlign: 'start'` sets the header at the start edge over the grid.
- Links: use cases without points, each cell linking to its page.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
