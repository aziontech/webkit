---
title: "Investor Marks Section"
description: "The investors band: a centered section title over a two-column bento grid where each cell is an investor's mark, linked to its site, that lifts on hover to reveal a \"visit website\" line."
import: "@aziontech/ui/investor-marks-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/investor-marks-section
md_url: https://design.azion.run/components/investor-marks-section.md
json_url: https://design.azion.run/components/investor-marks-section.json
---

# Investor Marks Section

> The investors band: a centered section title over a two-column bento grid where each cell is an investor's mark, linked to its site, that lifts on hover to reveal a "visit website" line. It is a page section: the site places it from a `{ _id: 'investor-marks-section', props }` entry and binds `props` straight onto it, and it composes `module`, `module-header`, `registration-frame` and `bento-grid`.

- Import: `import InvestorMarksSection from '@aziontech/ui/investor-marks-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [investor-marks-section.json](investor-marks-section.json)

## Usage

```vue
<script setup>
  import InvestorMarksSection from '@aziontech/ui/investor-marks-section'
</script>

<template>
  <InvestorMarksSection
    eyebrow="Investors"
    title="Backed by visionary investors"
    link-label="Visit website"
    :items="[
      {
        name: 'monashees+',
        logo: '/logos/monashees-reversed.svg',
        logoLight: '/logos/monashees-mono.svg',
        href: 'https://www.monashees.com'
      },
      {
        name: 'Qualcomm Ventures',
        logo: '/logos/qualcomm-reversed.svg',
        logoLight: '/logos/qualcomm-mono.svg',
        href: 'https://www.qualcommventures.com'
      }
    ]"
  />
</template>
```

## When to use

- On the company page, to name the investors with their marks.

## When not to use

- For client marks: use `client-mosaic-section` or `logo-wall-section`.

## Do

- Give each item a `logoLight` when its mark needs a different file on the light theme; otherwise one `logo` serves both.
- Keep `linkLabel` short; it is revealed under the mark on hover and read before the investor name.

## Related

- [bento-grid](bento-grid.md): the grid the marks are laid in.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `eyebrow` | `string` | `''` | Eyebrow above the section title. |
| `title` | `string` | `''` | Headline of the band, rendered by the centered section title as its `h2`; the band renders no header when empty. |
| `linkLabel` | `string` | `''` | Line revealed under a mark on hover, and the start of each link's accessible name. |
| `items` | `InvestorMarksSectionItem[]` | `[]` | The investors, in order; each is `{ name, logo, logoLight?, href }` where `logo` is the mark on the dark theme and `logoLight` the one on the light theme. |
| `anchor` | `string` | `''` | In-page id set on the band so a `#hash` link can scroll to it. |

## States

- Visual states: `default`, `hover` and `focus-visible` on each cell (fill rises, mark lifts, the link line appears)
- Empty: when `items` is empty the band renders nothing

## Accessibility

- Keyboard map: `Tab` moves between investor links; `Enter` follows one (opens in a new tab).
- ARIA: the band is a `<section>` named by its title (`aria-label`); each link's accessible name is "`linkLabel`, `name` (opens in a new tab)", or "`name` (opens in a new tab)" when `linkLabel` is empty; the revealed line is `aria-hidden` since the name already carries it; the two theme marks share the investor's name as `alt`.

## Right-to-left

- Icons: the `az-arrow-up-right` glyph is mirrored under `dir="rtl"` by the stylesheet; the investor marks are not mirrored.
- User data: investor names render as given.

## Responsive

- Container queries: none of its own; `bento-grid` lays the cells in two columns.
- Narrow (below `md`): the cells keep two columns and the marks scale down to their `max-w-48` box.
- Touch: each link is a full 12rem-tall cell; the hover reveal also shows on focus, and the link works without it.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `common.newTab` | `(opens in a new tab)` | — |

- Formatting: none; the revealed link line is the `linkLabel` prop.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it to show who invests in the company, as the company page does: a centered eyebrow and headline over the investor marks in a two-column bento grid. Hover or focus a mark to reveal its link line. A band with no items renders nothing at all.

File: `examples/investor-marks-section/default.vue`
