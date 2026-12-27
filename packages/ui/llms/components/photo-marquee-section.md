---
title: "Photo Marquee Section"
description: "The office band of the careers page: a horizontal section title over a framed strip of photographs of varied aspect ratios that scrolls continuously and pauses on hover, on focus or from its pause control."
import: "@aziontech/ui/photo-marquee-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/photo-marquee-section
md_url: https://design.azion.run/components/photo-marquee-section.md
json_url: https://design.azion.run/components/photo-marquee-section.json
---

# Photo Marquee Section

> The office band of the careers page: a horizontal section title over a framed strip of photographs of varied aspect ratios that scrolls continuously and pauses on hover, on focus or from its pause control; the loop is the one `marquee` runs on. It is a page section: the site places it from a `{ _id: 'photo-marquee-section', props }` entry and binds `props` straight onto it, and it composes `module`, `module-header` and `registration-frame`.

- Import: `import PhotoMarqueeSection from '@aziontech/ui/photo-marquee-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, site pages (page JSON)
- API as JSON: [photo-marquee-section.json](photo-marquee-section.json)

## Usage

```vue
<script setup>
  import PhotoMarqueeSection from '@aziontech/ui/photo-marquee-section'
</script>

<template>
  <PhotoMarqueeSection
    title="Work at Azion"
    description="You manage your own routine and answer for outcomes."
    description-width="wide"
    aria-label="Azion offices"
    :photos="[
      { src: '/careers/office-desks.jpg', alt: 'An open-plan office', width: 1066, height: 1600 },
      { src: '/careers/office-lounge.jpg', alt: 'A lounge corridor', width: 1600, height: 1066 }
    ]"
  />
</template>
```

## When to use

- Use PhotoMarqueeSection for a decorative moving strip of photos.
- To show a place or a team in pictures without a grid.

## When not to use

- For quotes: use `recognition-marquee-section`.

## Do

- Give every photo its `width` and `height` so the strip reserves each slot before the picture loads.
- Leave `duration` at `0` to let the strip pace itself (ten seconds per photo).

## Related

- [recognition-marquee-section](recognition-marquee-section.md): the sibling strip of quotes with the same loop.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` | `''` | Headline of the band, rendered by the horizontal section title as its `h2`; the band renders no header when empty. |
| `description` | `string` | `''` | Paragraph beside the headline. |
| `descriptionWidth` | `'narrow' \| 'wide'` | `'narrow'` | Width the description is capped at: `narrow` or `wide`. |
| `ariaLabel` | `string` | `''` | Accessible name of the scrolling region. |
| `duration` | `number` | `0` | Seconds one loop of the strip takes; `0` paces it at ten seconds per photo. |
| `photos` | `PhotoMarqueeSectionPhoto[]` | `[]` | The photographs, in order; each is `{ src, alt, width, height }`. |
| `anchor` | `string` | `''` | In-page id set on the band so a `#hash` link can scroll to it. |

## States

- Visual states: `default`, paused while the strip is hovered or holds focus, or while its pause control is pressed (the track carries `data-paused`)
- Empty: when `photos` is empty the band renders nothing
- The list repeats, at least once, until the strip is covered, so a short row loops without a gap; every duplicate is `aria-hidden`, its photos carry an empty `alt`, and it is hidden under reduced motion, where the region scrolls by hand instead

## Accessibility

- Keyboard map: `Tab` reaches the region, which pauses the loop, then the pause control (`Enter` / `Space` toggles it, WCAG 2.2.2); under reduced motion the control is hidden and arrow keys scroll the region.
- ARIA: the band is a `<section>` named by its title (`aria-label`); the strip is a `region` named by `ariaLabel`; every photo carries its `alt` once: the duplicate copy is `aria-hidden` with empty `alt`.

## Right-to-left

- Motion: under `dir="rtl"` the marquee track starts offset (`rtl:translate-x-1/2`) and the animation runs reversed, so photos flow in reading order; `motion-reduce` stops it in both.

## Responsive

- Container queries: none: the strip is a fixed-height row that loops horizontally.
- Narrow (below `sm`): photos are 20rem tall instead of 28rem.
- Touch: the strip is one focusable region; hover pauses the loop on a pointer device and focus pauses it on any device.
- Reflow: the strip clips inside its frame, so the page never scrolls horizontally at 320 px and 200 % zoom.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the band to show a place and its people in moving photographs, as the careers page does: the headline and wide description over a strip of six office photographs that scrolls continuously and pauses on hover or focus. A band with no photos renders nothing at all. Azion UI ships no editorial media, so the photos here are the neutral `@aziontech/ui/assets/placeholder-image.svg`; pass your own image URLs.

File: `examples/photo-marquee-section/default.vue`
