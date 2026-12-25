---
title: Carousel
description: "A horizontally scrollable track of cards with snap points and a pair of step controls."
import: "@aziontech/ui/carousel"
structure: composition
stability: ga
url: https://design.azion.run/components/carousel
md_url: https://design.azion.run/components/carousel.md
json_url: https://design.azion.run/components/carousel.json
---

# Carousel

> A horizontally scrollable track of cards with snap points and a pair of step controls. It is built on native scrolling and CSS scroll snap rather than a carousel runtime, so it is draggable, swipeable and keyboard-scrollable by default, and it never moves on its own. The unit is Carousel, then a `Carousel.Item` card, then its content: usually a `quote` or a `feature-item`.

- Import (dot notation): `import Carousel from '@aziontech/ui/carousel'`
- Root only (tree-shakeable): `import CarouselRoot from '@aziontech/ui/carousel-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [carousel.json](carousel.json)

Two layouts, set on the root with `variant`: `strip` (the default) sets the cards edge to edge with no gutter, each draws its own hairline and the next one overlaps it by a pixel, so the row reads as one ruled strip; `cards` separates them with a gutter and rounds each one, so the row reads as a set of standalone cards. Each card takes its width from its own `size`, never from a class. The track fades at whichever end still has cards past it. An optional `header` slot shares the row the step controls sit in: the band's title goes at the start and the controls move to the end, so a titled carousel needs no hand-built row around it.

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Common mistakes](#common-mistakes) · [Related](#related) · [API](#api) · [States](#states) · [Accessibility](#accessibility) · [Right-to-left](#right-to-left) · [Responsive](#responsive) · [Examples](#examples)

## Usage

```vue
<script setup>
  import Carousel from '@aziontech/ui/carousel'
</script>

<template>
  <Carousel
    variant="cards"
    aria-label="Customer stories"
  >
    <template #header>
      <h2>Customer stories</h2>
    </template>
    <template #controls>
      <Carousel.Previous />
      <Carousel.Next />
    </template>
    <Carousel.Item size="small">First slide</Carousel.Item>
    <Carousel.Item size="small">Second slide</Carousel.Item>
    <Carousel.Item size="small">Third slide</Carousel.Item>
  </Carousel>
</template>
```

**Three ways in**. The same data renders from a docs page as the `<Carousel>` tag `DocMarkdown` mounts (braced attribute values are JSON); each slide is a `<CarouselItem>` tag holding other tags (a `<Quote />`, a `<Card />`), and `DocMarkdown` adds the previous and next controls. The site places it through `card-carousel-section`; the `header` slot stays Vue.

## When to use

- Use Carousel when the reader steps through cards themself.
- When a set of cards, quotes, logos or figures is longer than the row it sits in and the reader chooses how far to go.
- For a peek-and-swipe row on narrow screens where a grid would stack into a very long column.
- Whenever the content is browsable rather than essential: a reader must never have to scroll a carousel to reach something they need.

## When not to use

- For content the reader must see: lay it out as a grid; anything past the first slide can be missed.
- For a vertical list: use `item` with `ItemGroup`.
- For a framed grid of unequal cells: use `bento-grid`.
- For a set of figures that fits the row: use `stats` or `logo-wall`, which wrap instead of scrolling.

## Do

- Never put essential content in a carousel. A slide past the first is content a reader may never see.
- Size the cards with `size` on `Carousel.Item` (`small` `var(--container-2xs)`, `medium` `var(--container-sm)`, `large` `var(--container-md)`; each capped at 85% of the viewport on phones). Never put width classes on the item: they fight its own width and the `no-style-override` lint rejects them.
- Put content straight into `Carousel.Item`, not inside another framed box. The item is already the card (border, surface, padding), and a second frame inside it draws two rules.
- Pick the layout with `variant`: `strip` for a ruled row of quotes or figures that reads as one surface, `cards` for standalone cards with a gutter (use-case cards, articles). Never add margins to the items to fake a gutter.
- Put the band's title in the `header` slot when the controls belong on the title row; the controls then sit at the row's end. For a whole titled band of overline/title/text cards use the `card-carousel-section` section instead of composing one.
- Keep a partial slide visible at the trailing edge on narrow screens; a peek is what tells a reader the track scrolls at all.
- The track is dragged with the pointer as well as scrolled. A mouse gets a grab cursor and drags the row directly; touch and pen keep native scrolling and its momentum, which is already better than anything a handler would impose.
- Always name the carousel with `aria-label`. "Customer stories" tells a screen-reader user what they are about to scroll through; an unnamed scroll region does not.
- The track never advances on its own, and it must not be made to. Auto-advancing content needs a pause control under WCAG 2.2.2 and steals reading time from everyone.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `kind` is now `variant`.

## Related

- [bento-grid](bento-grid.md): the framed grid, when everything should be visible at once.
- [logo-wall](logo-wall.md): a wrapping grid of marks; reach for the carousel only when the wall is too long.
- [feature-item](feature-item.md): the usual slide content.
- [scroll-area](scroll-area.md): the console's styled scroll container; this one owns snap points and step controls.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ariaLabel` | `string` | `''` | Accessible name for the scrollable track, announced before its contents. |
| `variant` | `'strip' \| 'cards'` | `'strip'` | Layout of the row: `strip` sets the cards edge to edge as one ruled strip, `cards` separates them with a gutter and rounds each card. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The slides, composed as `Carousel.Item` elements in reading order. |
| `controls` | — | The step controls, composed as `Carousel.Previous` and `Carousel.Next`; rendered above the track, at the row's end when a header is set. |
| `header` | — | Content at the start of the controls row, usually the band's title; the controls move to the row's end. |

The compound `./carousel` also exports `useCarouselContext` and the `CarouselContext` type, so an app can write its own context-aware part; the composable throws outside the root.

### Carousel.Item

Import: `import CarouselItem from '@aziontech/ui/carousel-item'`

one card; a bordered, padded surface that is a snap point in the track, does not shrink and stretches its content to the row's tallest card. Prop `size?: CarouselItemSize` (`'small' | 'medium' | 'large'`, default `'medium'`) sets its width: `small` `var(--container-2xs)`, `medium` `var(--container-sm)`, `large` `var(--container-md)`, each at most 85% of the viewport below `sm`; carried as `data-size`. It reads the root's `variant` from the carousel context and carries it as `data-variant`: under `cards` it rounds its corners (`var(--shape-card)`) and drops the one-pixel overlap. `CarouselItemSize` is an exported type.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Width of the card: `small`, `medium` or `large` on the container scale, each at most 85% of the viewport below the small breakpoint. |

### Carousel.Previous

Import: `import CarouselPrevious from '@aziontech/ui/carousel-previous'`

context-aware control that steps the track back; hidden at the start.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ariaLabel` | `string` | `''` | Accessible name for the control that steps the track back. Empty uses the locale catalog (`Previous slide`). |

### Carousel.Next

Import: `import CarouselNext from '@aziontech/ui/carousel-next'`

context-aware control that steps the track forward; hidden at the end.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ariaLabel` | `string` | `''` | Accessible name for the control that steps the track forward. Empty uses the locale catalog (`Next slide`). |

## States

- Visual states: `default`, plus `hover` / `focus-visible` / hidden on each step control
- `data-slot="carousel"` on the root (each part carries its own name), so an app can style any part from outside
- The row above the track renders only when `header` or `controls` is filled; with a header it spreads the header to the start and the controls to the end, without one the controls sit at the row's end too, so a hidden control never leaves a gap before the visible one
- `data-scrollable` is present on the root while the track overflows its row; a track that fits shows no controls
- `data-can-scroll-prev` / `data-can-scroll-next` are on the root and the track while the track has content past its start / end edge. The track fades only the edge that continues, over 12% of its own width (below `sm`, 8% at the end and none at the start), so the row at rest fades on the right alone
- The fade stands down while the track has keyboard focus, so the focus ring it would otherwise mask is fully visible
- The track carries `data-scrollable` too, which is what gives it the grab cursor; a track that fits shows the ordinary pointer, because there is nothing to drag
- `data-dragging` is on the track for the length of a mouse drag: the cursor closes, snapping and smooth scrolling stand down so the row tracks the pointer exactly, and text selection is suppressed
- A drag that travels more than a few pixels swallows the click it ends on, so releasing over a link inside a slide does not follow it; pressing on a link or an image drags the row, never the link or image itself
- Each control shows only while the track can scroll its way: at its end of the track it is `aria-disabled="true"` and `invisible` (out of sight, the tab order and the accessibility tree), so a reader is never offered a step that does nothing. It keeps its place in the row, so the other control never moves under the pointer. When the control that leaves has focus, focus moves to the track, whose arrow keys keep scrolling
- The track is focusable and shows the focus ring, because a scrollable region must be reachable by keyboard

## Accessibility

- Keyboard map: `Tab` reaches the controls and the track itself; with the track focused the arrow keys scroll it natively, and `Enter` / `Space` on a control steps one slide. No custom key handler replaces native scrolling. A slide less than half in view is `inert` (the root measures the slides on scroll and resize), so `Tab` and screen readers reach only the slides that show; scrolling it into view makes it reachable again. When the slide that leaves holds focus, focus moves to the track before the slide turns `inert`. Pointer dragging is an addition for mice, never the only way to move the track: the keyboard, the wheel, touch and the step controls all still reach every slide.
- ARIA: the root is a `<section>` with `aria-roledescription="carousel"` named by `ariaLabel`; the track is a `<ul>` of `<li>` slides carrying `tabindex="0"` so the scrollable region is keyboard-reachable (WCAG 2.1.1); each slide keeps its list item role and names its place, `aria-roledescription="slide"` with `aria-label="N of M"` (catalog keys `carousel.slideRoleDescription` and `carousel.slideLabel`, counted in reading order through the shared item registry, so the server HTML has them too; a `group` role is not allowed on `<li>` in ARIA in HTML, so the list stays a list). each control is a real `<button>` with its own `ariaLabel`, and `aria-disabled="true"` (never the native `disabled`, which would drop it from the tab order) at its end of the track.
- WAI-ARIA patterns: `carousel`. Each is checked by its shared pattern check from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Icons: the previous/next chevrons mirror (`rtl:-scale-x-100`).
- Keyboard and buttons: next scrolls toward the end edge; the scroll sign is inverted under `dir="rtl"` (`useDirection(track)`), and progress reads `Math.abs(scrollLeft)` because `scrollLeft` is zero or negative under `rtl`.
- Edge fades: the start/end masks follow the reading direction.

## Responsive

- The track scrolls at every width; below `sm` every item is 85% of the track's width, so one card fills a phone with the next one peeking, and the trailing fade narrows to 8% so it lies over that peek and never over the current card's text; the leading fade stands down there, since a snapped card starts at the track's edge.
- The header row keeps the controls on the same line as the header at every width; a one-line header centres on the controls, and a long header wraps inside its own cell with the controls at its bottom edge.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use for a row of customer quotes that reads as one ruled strip, as the home page shows them: `variant="strip"`, the default, with five large cards that meet with no gutter. They are wider together than the row, so the track scrolls and the row fades at the end that continues. Drag the track, swipe it, or focus it and use the arrow keys: the step controls are one way in, not the only one. Each control shows only while there is more on its side, so at rest only Next is visible and a reader is never offered a step that does nothing.

File: `examples/carousel/default.vue`

#### Cards

Use when each card stands on its own, such as a set of quotes in a band: `variant="cards"` separates the cards with a gutter and rounds each one.

File: `examples/carousel/cards.vue`

### Sizes

#### Sizes

The whole `size` scale of `Carousel.Item` side by side: `small` for short quotes and links, `medium` (the default) for use cases and feature cards, `large` for full customer quotes. Size each card with `size`, never with a width class.

File: `examples/carousel/sizes.vue`

### Content

#### Titled cards

Use to give the row a title, such as See how to use above use-case cards: the `header` slot puts the band's title on the row the step controls sit in, with the controls at its end. The cards use `variant="cards"` and keep the default medium width. For the whole band of eyebrow, title, text and link cards, reach for `card-carousel-section` instead of composing one.

File: `examples/carousel/titled-cards.vue`

### Behavior

#### Peek

Use to tell a reader the track continues before they touch a control: small cards, so one lands part-way across the trailing edge under the fade. Narrow the viewport and the peek stays. The card width is fixed, so the row simply shows fewer of them.

File: `examples/carousel/peek.vue`

### Compositions

#### Markdown

Use to put a carousel in a docs page: `DocMarkdown` turns a `<Carousel>` tag into a real `Carousel`. Braced attribute values are JSON, so a docs author copies them from the props or a page entry and never imports the component. Each slide is a `<CarouselItem>` tag holding other tags (here `<Quote />`), and `DocMarkdown` adds the previous and next controls.

File: `examples/carousel/markdown.vue`
