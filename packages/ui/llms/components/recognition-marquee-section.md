---
title: "Recognition Marquee Section"
description: "The analyst-recognition band: a section title over a framed strip of signed quotes that scrolls continuously and pauses on hover, on focus or from its pause control; the loop is the one `marquee` runs on."
import: "@aziontech/ui/recognition-marquee-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/recognition-marquee-section
md_url: https://design.azion.run/components/recognition-marquee-section.md
json_url: https://design.azion.run/components/recognition-marquee-section.json
---

# Recognition Marquee Section

> The analyst-recognition band: a section title over a framed strip of signed quotes (one per report, marked by the firm's logo) that scrolls continuously and pauses on hover, on focus or from its pause control; the loop is the one `marquee` runs on. It is a page section: the site places it from a `{ _id: 'recognition-marquee-section', props }` entry and binds `props` straight onto it, and it composes `module`, `module-header`, `registration-frame`, `quote`, `tag` and `button`.

- Import: `import RecognitionMarqueeSection from '@aziontech/ui/recognition-marquee-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, site pages (page JSON)
- API as JSON: [recognition-marquee-section.json](recognition-marquee-section.json)

## Usage

```vue
<script setup>
  import RecognitionMarqueeSection from '@aziontech/ui/recognition-marquee-section'
</script>

<template>
  <RecognitionMarqueeSection
    eyebrow="Analysts"
    title="Recognized as a market leader"
    aria-label="Analyst recognitions"
    :items="[
      {
        text: 'Named a Leader and Fast Mover.',
        reportName: 'GigaOm Radar for Full-Stack Edge Deployments',
        date: 'May 2026',
        firmName: 'GigaOm',
        logo: '/logos/gigaom-reversed.svg',
        logoLight: '/logos/gigaom-color.svg'
      },
      {
        text: 'Recognized as a Leader in CDN.',
        reportName: 'G2 Reports',
        date: 'March 2026',
        firmName: 'G2',
        logo: '/logos/g2.svg',
        tag: 'Recognition',
        action: { label: 'Read the report', href: 'https://example.com/g2-reports', trailing: true }
      }
    ]"
  />
</template>
```

## When to use

- Use RecognitionMarqueeSection only for a looping row of analyst or press quotes.
- To list analyst reports and awards on a page that needs third-party proof.

## When not to use

- For office photos: use `photo-marquee-section`.
- For customer quotes: use `client-quotes-section`.

## Do

- Five to eight items; the loop needs enough width to read as continuous.
- Give an item a `tag` only to say what kind of proof it is (a ranking, an award), and an `action` only when the report has a page to read.
- Leave `duration` at `0` to let the strip pace itself (twelve seconds per item).
- Take each firm's logo from the Recognitions group, the analyst firms and review sites of the kit: `import { recognition } from '@aziontech/ui/assets/recognition-registry'`, then `logo` and `logoLight` from `recognition('gigaom')`, or import one file such as `@aziontech/ui/assets/gigaom-extended-color.svg`. The group is for the Azion team (Marketing › Recognitions) and stays out of the public Brand marks gallery; the G2 Leader and High Performer badge files are not in it yet, so sign a G2 recognition with the G2 logo.

## Related

- [quote](quote.md): the signed card each recognition renders with.
- [photo-marquee-section](photo-marquee-section.md): the sibling strip of pictures with the same loop.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `eyebrow` | `string` | `''` | Eyebrow above the section title. |
| `title` | `string` | `''` | Headline of the band, rendered by the section title as its `h2`; the band renders no header when empty. |
| `ariaLabel` | `string` | `''` | Accessible name of the scrolling region. |
| `duration` | `number` | `0` | Seconds one loop of the strip takes; `0` paces it at twelve seconds per item. |
| `items` | `RecognitionMarqueeSectionItem[]` | `[]` | The recognitions, in order; each is `{ text, reportName, date?, firmName, logo, logoLight?, tag?, action? }` where `logo` is the firm's mark on the dark theme and `logoLight` the one on the light theme, `tag` a short label over the card and `action` `{ label, href, trailing?, target? }` a link under the attribution. |
| `anchor` | `string` | `''` | In-page id set on the band so a `#hash` link can scroll to it. |

## States

- Visual states: `default`, paused while the strip is hovered or holds focus, or while its pause control is pressed (the track carries `data-paused`)
- Empty: when `items` is empty the band renders nothing
- An item with a `tag` draws an accent `Tag` over its quote; an item with an `action` draws a ghost link button under the attribution (a trailing chevron when `trailing`)
- The list repeats, at least once, until the strip is covered, so a short row loops without a gap; every duplicate is `inert` and hidden under reduced motion, where the region scrolls by hand instead

## Accessibility

- Keyboard map: `Tab` reaches the region, which pauses the loop, then each item's action link (focus inside the strip keeps it paused), then the pause control (`Enter` / `Space` toggles it, WCAG 2.2.2); under reduced motion the control is hidden and arrow keys scroll the region.
- ARIA: the band is a `<section>` named by its title (`aria-label`); the strip is a `region` named by `ariaLabel`; the second copy of the list is `inert`, so assistive technology skips it and none of its action links takes focus; an action with `target: '_blank'` says it opens a new tab in its accessible name; each firm mark carries `firmName` as `alt`; each recognition is a `blockquote` signed by its report and date.

## Right-to-left

- Motion: under `dir="rtl"` the marquee track starts offset (`rtl:translate-x-1/2`) and the animation runs reversed; `motion-reduce` stops it in both.

## Responsive

- Container queries: none: the strip is a fixed-height row that loops horizontally.
- Narrow (below `sm`): each card is 85 % of the viewport wide, capped at `--container-md`.
- Touch: the strip is one focusable region; hover pauses the loop on a pointer device and focus pauses it on any device.
- Reflow: the strip clips inside its frame, so the page never scrolls horizontally at 320 px and 200 % zoom.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the band to show what analysts say about the product, as the analyst-recognitions page does: the eyebrow and headline above a framed strip of seven signed recognitions, each marked by its firm logo. A band with no items renders nothing at all.

File: `examples/recognition-marquee-section/default.vue`
