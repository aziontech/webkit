---
title: "Card Carousel Section"
description: "The titled card-carousel-section band of a product or solution page: a section title on the start of the row with the previous/next controls at its end, over a horizontally scrolling track of standalone cards."
import: "@aziontech/ui/card-carousel-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/card-carousel-section
md_url: https://design.azion.run/components/card-carousel-section.md
json_url: https://design.azion.run/components/card-carousel-section.json
---

# Card Carousel Section

> The titled card-carousel-section band of a product or solution page: a section title on the start of the row with the previous/next controls at its end, over a horizontally scrolling track of standalone cards. Each card is an optional overline (the category), a heading, a sentence and, when it links somewhere, a mono link label closed by an arrow ("See example", "See solution"). The band answers "see how to use", "industries", "orchestration with control" on azion.com product pages, where the cases outnumber the row. It is a page section (the site places it from a `{ _id: 'card-carousel-section', props }` entry and binds `props` straight onto it) so its whole API is the props below. It composes `carousel` (`variant="cards"`, its `header` slot, `size="medium"` items and its step controls), `module-header` and `eyebrow`, and owns only the card's inner layout.

- Import: `import CardCarouselSection from '@aziontech/ui/card-carousel-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, site pages (page JSON)
- API as JSON: [card-carousel-section.json](card-carousel-section.json)

## Usage

```vue
<script setup>
  import CardCarouselSection from '@aziontech/ui/card-carousel-section'
</script>

<template>
  <CardCarouselSection
    title="See how to use"
    :items="[
      {
        eyebrow: 'E-commerce',
        title: 'E-commerce product image optimization',
        description: 'Serve product images at the right size and format for each device.',
        href: '/docs/image-processor/ecommerce',
        linkLabel: 'See example'
      },
      {
        eyebrow: 'Media',
        title: 'News and media site responsive images',
        description: 'Deliver article images that load instantly on any device.',
        href: '/docs/image-processor/media',
        linkLabel: 'See example'
      }
    ]"
  />
</template>
```

## When to use

- Use CardCarouselSection for four or more marketing cards the reader steps through.
- Four or more cases, industries or examples of equal weight that do not all need to be seen: the reader steps through them.
- When each case is a short card (overline, heading, one or two sentences) that may link to its own page or example.

## When not to use

- When every case must be visible, or there are three or six of equal weight: use `capability-grid-section` (linked grid) or `customer-use-cases-section` (grid with one action).
- For a quote or testimonial row: use `client-quotes-section`.
- For numbered principles pinned while the page scrolls: use `process-scroll-section` with `pinned`.
- For articles with images: use `article-cards-section`.

## Do

- Give the band a `title`; its arrows sit on the title row, and the title names the row for assistive technology.
- Keep each card to a heading and one or two sentences, so the row height stays even.
- Use `eyebrow` on every card or on none; a row where some cards carry an overline reads as ragged.
- Give every card a `linkLabel` when every card has an `href`, and none when none does. The label is a visual cue; the card heading is the link.
- Pass as many cards as the content has; the track scrolls, so the count never has to fill the row.

## Related

- [carousel](carousel.md): the primitive this band composes; reach for it directly only for a non-card row.
- [capability-grid-section](capability-grid-section.md): the same content as a static, fully visible grid.
- [process-scroll-section](process-scroll-section.md): numbered dark cards, pinned on scroll with `pinned`.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `anchor` | `string` | `''` | In-page id set on the band so a hash link can target it. |
| `eyebrow` | `string` | `''` | Eyebrow above the band title. |
| `title` | `string` | `''` | Headline of the band, rendered as its `h2` at the start of the row the step controls end; the band renders no title when empty. |
| `description` | `string` | `''` | Supporting sentence under the headline. |
| `items` | `CardCarouselSectionItem[]` | `[]` | The cards, in order; each is `{ eyebrow?, title, description, href?, linkLabel? }`, and a card with `href` links to it. |
| `ariaLabel` | `string` | `''` | Accessible name of the card row; defaults to the title. |

## States

- Empty: with no `items` the band renders nothing, no title, no controls.
- Untitled: with no `title` the controls sit alone at the end of the row (the carousel's own layout) and the row is named by `ariaLabel` only.
- Unlinked card: without `href` the card is a plain card with no hover state and no link label.
- Each step control shows only while the track can scroll its way, from the carousel; a row that fits shows neither.
- `loading`, `error`, `disabled`, `readonly`, `invalid`, `open`: the band cannot be in these states; it renders static content from props.

## Accessibility

- Pattern: the WAI-ARIA APG carousel (`aria-roledescription="carousel"`, named region) from `carousel`; the band root is a plain container so the row is the one named region, named by `ariaLabel` or the title.
- Outline: the title is the section title's `h2`; each card heading is an `h3`.
- Links: on a linked card the `h3` holds the anchor, so the link's name is the card title; a stretched `::after` makes the whole card its hit area. The link label and its arrow are `aria-hidden` decoration.
- Keyboard map: `Tab` reaches the previous control, the next control, the track (arrow keys scroll it natively) and each card link in order; `Enter` / `Space` on a control steps one card; `Enter` on a card link follows it. A card that scrolls into focus is brought into view by the browser.

## Right-to-left

- Icons: the link arrow (`az az-arrow-right`) mirrors under `rtl:-scale-x-100` and its hover nudge runs toward the end edge (`rtl:group-hover/card:-translate-x-0.5`); the carousel's chevrons mirror in `carousel`.
- Keyboard: the next control steps toward the end edge in both directions (`carousel`).

## Responsive

- Container queries: none; the cards have a fixed width (`size="medium"`, `var(--container-sm)`) and the track scrolls.
- Narrow (≤ 640 px): each card is 85% of the viewport wide, so one card fills a phone and the next peeks; the title wraps inside its cell while the controls stay on its row.
- Touch: the track swipes natively; the hover nudge is decoration only, and every card stays a full-card link on touch.
- Reflow: the page never scrolls sideways at 320 px; only the track does, which is the component's purpose (WCAG 1.4.10 exception for a carousel).

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the band for a row of linked cards that scrolls, like the "See how to use" band of a product page: the title at the start of the row, the previous and next controls at its end, and six cards in a track that scrolls past the row. Each card is an eyebrow, a heading, a sentence and a mono "See example" label; the heading is the link and the whole card is its hit area, so hovering anywhere nudges the arrow.

File: `examples/card-carousel-section/default.vue`

### Plain

Use plain cards when the items lead nowhere, here industries with no eyebrow and no link: each card is a heading and a sentence, with no hover state and no link label. The band takes an eyebrow above its own title.

File: `examples/card-carousel-section/plain.vue`
