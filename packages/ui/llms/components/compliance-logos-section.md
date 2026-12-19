---
title: "Compliance Logos Section"
description: "The compliance band: a framed media split whose copy states the certifications and whose media is a frame grid of badges, each a picture over a check-marked pill, closed by a \"see more\" cell."
import: "@aziontech/ui/compliance-logos-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/compliance-logos-section
md_url: https://design.azion.run/components/compliance-logos-section.md
json_url: https://design.azion.run/components/compliance-logos-section.json
---

# Compliance Logos Section

> The compliance band: a framed media split whose copy states the certifications and whose media is a frame grid of badges, each a picture over a check-marked pill, closed by a "see more" cell. It is a page section: the site places it from a `{ _id: 'compliance-logos-section', props }` entry and binds `props` straight onto it, and it composes `module`, `media-split` and `card-grid`.

- Import: `import ComplianceLogosSection from '@aziontech/ui/compliance-logos-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [compliance-logos-section.json](compliance-logos-section.json)

## Usage

```vue
<script setup>
  import ComplianceLogosSection from '@aziontech/ui/compliance-logos-section'
</script>

<template>
  <ComplianceLogosSection
    eyebrow="Compliance"
    title="Meet your compliance requirements"
    aria-label="Compliance certifications"
    :certifications="[
      { label: 'SOC 2 & 3', badge: '/badges/soc.svg', alt: 'AICPA SOC 2 Type 2 and SOC 3 badge' },
      { label: 'PCI DSS', badge: '/badges/pci.svg', alt: 'PCI DSS badge' }
    ]"
    :primary-action="{ label: 'See more', href: '/compliance' }"
  />
</template>
```

## When to use

- On security, enterprise or pricing pages, to list the certifications and link to the compliance page.

## When not to use

- For client logos: use `logo-wall-section` or `client-mosaic-section`.

## Do

- Four or five certifications plus the link cell fill two rows of three.
- Give every badge an `alt` naming the certification; the pill repeats it for sighted readers.

## Related

- [media-split](media-split.md): the copy-beside-media band this section renders through.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `eyebrow` | `string` | `''` | Eyebrow above the headline. |
| `title` | `string` | `''` | Headline of the band, rendered by the media split as its `h2`; the band renders nothing when empty. |
| `description` | `string` | `''` | Supporting sentence under the headline. |
| `ariaLabel` | `string` | `''` | Accessible name of the badge list. |
| `certifications` | `ComplianceLogosSectionCertification[]` | `[]` | The badges, in order; each is `{ label, badge, alt }` where `badge` is the picture URL and `label` the pill text. |
| `primaryAction` | `ModuleHeaderAction` | `undefined` | The closing "see more" cell; `{ label, href, target? }`. `target: '_blank'` opens a new tab with `rel="noopener noreferrer"` and says so to screen readers. Omitted when absent. |
| `anchor` | `string` | `''` | In-page id set on the band so a `#hash` link can scroll to it. |

## Assets

- Backdrops: every valid name is in [backdrops.md](../foundations/backdrops.md) (MCP `list_assets({ kind: "backdrops" })`). An unknown variant falls back to the component default.

## States

- Visual states: `default`, `hover` and `focus-visible` on the see-more cell
- Empty: when `title` is empty the band renders nothing; when `certifications` is empty the media holds only the see-more cell, if any

## Accessibility

- Keyboard map: `Tab` reaches the see-more link; `Enter` follows it.
- ARIA: the band is a plain `div`; the named landmark is `media-split`'s own section (labelled by `title`), so no second landmark is added; the badge grid is a list (`role="list"` named by `ariaLabel`) of list items; each badge image carries its `alt`; the check bubble and chevron are `aria-hidden`.

## Right-to-left

- Icons: the "more" chevron mirrors (`rtl:-scale-x-100`) and its hover nudge moves toward the end edge.

## Responsive

- Container queries: none of its own; `media-split` stacks the copy over the grid below its breakpoint.
- Narrow (below `md`): the badge grid drops from three columns to two.
- Touch: the see-more cell is a full grid cell; nothing depends on hover.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the band to list certifications, as the marketing site places it: the certifications headline and lead in the media split, five certification badges in a frame grid, and a closing "See more" cell linking to the compliance page. A band with no title renders nothing at all.

File: `examples/compliance-logos-section/default.vue`
