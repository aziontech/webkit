---
title: "Media Split"
description: "A two-column band pairing a block of copy with a piece of media (a screenshot, diagram or short video) each holding half the frame."
import: "@aziontech/ui/media-split"
structure: monolithic
stability: ga
url: https://design.azion.run/components/media-split
md_url: https://design.azion.run/components/media-split.md
json_url: https://design.azion.run/components/media-split.json
---

# Media Split

> A two-column band pairing a block of copy with a piece of media (a screenshot, diagram or short video) each holding half the frame. It is the workhorse section of a product page: one claim, one picture of the claim, repeated down the page with the sides alternating. It is a **sub-section**, not a section header, and its typography says so: the headline is `heading-md` against `module-header`'s `heading-xl`, because these bands sit _inside_ a section that a `module-header` has already opened.

- Import: `import MediaSplit from '@aziontech/ui/media-split'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, site pages (page JSON)
- API as JSON: [media-split.json](media-split.json)

A band that needs the larger weight is opening a section, and wants `module-header`. Typographic weight and heading level are separate choices. The band sets its headline at `heading-md`, or `heading-xl` when `size` is `large`; `headingLevel` decides whether that headline is an `h2` or an `h3`, so a band nested under a section that already has its own `h2` does not open a second one at the same level. The seam between the two cells is the grid's own one-pixel gap over a rule fill, so neither cell draws a border and the hairline lands in the same place whichever side the media is on: horizontal while the band is stacked, vertical once it splits. `divided` drops it for a band whose two halves should read as one plate. Whether the band ever splits is `orientation`'s call. `horizontal` is the band proper: it splits on its own width, not the screen's (stacked while the band is narrower than 60rem, two equal cells once it is 60rem wide) so a band in a narrow column (a docs preview, a sidebar layout) stacks while a full-width one splits. `vertical` holds the stacked form at every width, and `variant` then picks whether the media sits above the copy or below it rather than left or right: the shape a band takes in a column too narrow to carry two halves.

## Usage

```vue
<script setup>
  import Illustration from '@aziontech/ui/illustration'
  import MediaSplit from '@aziontech/ui/media-split'
</script>

<template>
  
  <MediaSplit
    eyebrow="Observability"
    title="See every request as it happens."
    description="Logs stream from every data center in real time, with no agent to install and no sampling."
  >
    <template #media>
      <Illustration name="live-debugging" />
    </template>
  </MediaSplit>

  
  <MediaSplit
    title="See every request as it happens."
    src="/media/real-time-logs.png"
    alt="A live log stream showing requests from twelve data centers"
  />

  
  <MediaSplit
    orientation="vertical"
    variant="media-start"
    :divided="false"
    fill="surface"
    title="See every request as it happens."
    description="Logs stream from every data center in real time."
  >
    <template #media>
      <Illustration name="live-debugging" />
    </template>
  </MediaSplit>
</template>
```

## When to use

- Rendering page JSON, or you need a whole band with no custom content: the section (`media-split-section`). Building an SFC by hand, needing slots, or nesting inside another band: the primitive (`media-split`).
- Use MediaSplit (primitive) to pair copy with one piece of media in a hand-built SFC.
- To pair one capability's explanation with a screenshot or diagram of it.
- Down a product page, alternating `variant` so consecutive bands mirror each other.
- With `framed` off inside a page column that already draws the frame, and on when the band stands alone.
- With `heading-level="3"` whenever a `module-header` has already opened the section the band sits in.
- With `orientation="vertical"` in a column too narrow for two halves (a page aside, a grid cell) where the band would otherwise squeeze both.
- Whenever the media carries as much of the message as the copy does.

## When not to use

- For copy with no media: use `module-header`, which is the header band.
- For one claim beside its picture or scene placed from page JSON: use `media-split-section`.
- For the closing ask: use `call-to-action`; for a mid-page announcement: use `call-to-action` with `variant="announcement"`.
- For several short claims side by side: use `feature-item` in a `card-grid`.
- For a picture with no explanation: use `illustration` directly.

## Do

- By default the band draws no frame of its own: the rule and the corner marks belong to the `module` or `registration-frame` that the page assembles it into, so a band placed in a framed column never lands a second hairline on the column's own.
- A run of bands goes in a `split-stack`, not in a frame per band: the stack draws each band's rules and the band frames its two cells. Leave `framed` off there, or the band draws a second set of rules over the stack's.
- Alternate `variant` down a page so consecutive bands mirror; two identical bands in a row read as one.
- Reach for `orientation="vertical"` when the column is too narrow to carry two halves, not to vary the rhythm of a wide page: a vertical band across a full-width page reads as a card that lost its grid.
- Composed into a grid of cells, the band fills the cell it is given: the copy column floors its actions, so a row of vertical bands lines up on its buttons. Let the grid own the seams there: `divided` off, `framed` off.
- Keep the seam unless the two halves are meant to read as one thing: `divided` off on a `surface` fill is a single plate with a picture in it, and on a `canvas` fill it is two cells that merely touch.
- Keep the copy to a headline and a short paragraph: the media is the other half of the argument, not decoration beside a wall of text.
- Give the media a real `alt` that says what it shows, not what it is. "Deployment succeeded in 1.2s" beats "screenshot".
- Reach for an official `illustration` scene before a screenshot: it is vector, it follows the canvas the library is drawn on, and its transparent ground is what the band's lattice is there for. `src` is the plain-picture path: a raster covers the ground rather than sitting on it.
- Use the `media` slot when the media is not a plain image: a video, a chart or a composed figure belongs there rather than in `src`.
- Let the band's own ground carry a scene with a transparent canvas: an `illustration` needs nothing behind it. Quiet or kill the lattice from the call site with `--texture-ink`, which the layer inherits from the band's root; a media element that paints its own opaque backdrop covers it anyway.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `align` values: `top` → `start`.
- `kind` is now `variant`.

## Related

- [module-header](module-header.md): the copy-only section header.
- [feature-item](feature-item.md): the smaller unit when a page needs several claims rather than one.
- [illustration](illustration.md): the media itself; a scene dropped in the `media` slot is what the band's ground is drawn for.
- [texture](texture.md): the material the media half is grounded with; compose it yourself when a band needs a different one.
- [registration-frame](registration-frame.md): the frame the band is drawn with. With `framed` on, or inside a `split-stack`, each of the band's two cells is its own `registration-frame`.
- [split-stack](split-stack.md): the run that stacks these bands; inside it every band frames its two cells, left and right, under the rules the stack draws.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` |  | **Required.** Headline of the band, rendered as its `h2`. |
| `description` | `string` | `''` | Supporting paragraph under the headline; overridden by the default slot. |
| `eyebrow` | `string` | `''` | Short uppercase overline rendered above the headline. |
| `src` | `string` | `''` | URL of the band's image; ignored when the `media` slot is filled. |
| `alt` | `string` | `''` | Alternative text describing what the image shows. |
| `fetchPriority` | `'high' \| 'low' \| 'auto'` | `'auto'` | Browser fetch priority of the image (`fetchpriority`): `'high'` for the image that is the page's largest paint above the fold, which also loads it eagerly; `'auto'` and `'low'` keep it lazy. |
| `variant` | `'media-end' \| 'media-start'` | `'media-end'` | Which end the media sits on: the closing cell once the band splits, or the lower one when the band is vertical. `media-end` puts the copy first. |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Axis the band splits on. `horizontal` sets the cells side by side once the band is 60rem wide; `vertical` holds them stacked at every width. |
| `fill` | `'canvas' \| 'surface'` | `'canvas'` | The copy cell's fill. `canvas` lets the band sit in the page column; `surface` lifts it onto its own plate. The media cell follows `mediaFill`. |
| `mediaFill` | `'canvas' \| 'surface'` | `'surface'` | The media cell's fill. `surface` sets the asset on its own plate, one step off the page; `canvas` lets the whole band sit on the page. |
| `framed` | `boolean` | `false` | Draw the band's own registration frame: its top and bottom rules, with the copy and the media framed as two cells, each with its four marks. Turn it off when the page already wraps the band in a frame. |
| `divided` | `boolean` | `true` | Draw the seam between the copy and the media. Turn it off for a band whose two halves should read as one plate. |
| `headingLevel` | `2 \| 3` | `2` | Level of the band's headline element. Drop it to `3` when the band is a sub-band of a section a `module-header` has already opened with its `h2`, so the document outline stays in order. |
| `texture` | `'dots' \| 'grid' \| 'lines' \| 'dither' \| 'pixelate' \| 'none'` | `'grid'` | Texture the media half is grounded with; `none` leaves the cell bare. |
| `textureSize` | `'small' \| 'medium' \| 'large'` | `'medium'` | Pitch of the ground's tiling — how far apart its cells sit. |
| `textureFade` | `'none' \| 'top' \| 'bottom' \| 'left' \| 'right' \| 'edges' \| 'vignette'` | `'vignette'` | How the ground fades out before the cell's edges. |
| `mediaPadded` | `boolean` | `false` | Inset the media from the cell's edges. An exported asset carries its own air and runs flush; a screenshot or a composed panel wants the inset. |
| `mediaHref` | `string` | `''` | URL the band links to. With it set the media cell is one link named by the band's `title`, a click anywhere else on the band follows it, and hovering the band reveals the chevron affordance and the hover state of its link actions. |
| `align` | `'start' \| 'center'` | `'start'` | Where the copy sits down its cell. `start` holds the copy at the cell's top and floors the actions so consecutive bands align on them; `center` sets the copy on the cell's vertical middle and still floors the actions, so they line up with the media cell's chevron affordance. |
| `size` | `'medium' \| 'large'` | `'medium'` | Type scale and air of the copy. `medium` sets the headline at heading-md for a band beside other content; `large` sets it at heading-xl with a larger description and pads the copy cell a step wider, for a band that carries only its headline and actions. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Description body; replaces the `description` prop when provided. |
| `content` | — | Further copy-column content under the description — an inventory, a list of surfaces — inside the paragraph's own measure. |
| `media` | — | The band's media; replaces the image built from `src`. |
| `actions` | — | Optional controls under the copy, floored so consecutive bands align on them. Default-size (40px) buttons: `variant="secondary"` for the action, `variant="outline"` for a second beside it, `icon="az az-chevron-right"` + `icon-position="trailing"` when it leaves the page. |

## Assets

- Backdrops: every valid name is in [backdrops.md](../foundations/backdrops.md) (MCP `list_assets({ kind: "backdrops" })`). An unknown variant falls back to the component default.

## States

- The `src` image decodes off the main thread and loads lazily (`loading="lazy"`, `decoding="async"`); `fetchPriority="high"` lands as `fetchpriority="high"` and `loading="eager"`, for a band whose image is the page's largest paint
- `data-variant` mirrors the `variant` prop and drives which column the media occupies
- `data-media` is present when the band has media (either `src` or the `media` slot), and is what switches the band between one and two columns
- `data-orientation` mirrors the `orientation` prop; `vertical` holds the stacked layout at every width, so the band never reaches two columns and `variant` decides which cell is on top instead of which is on the right
- With `framed` on, or when the band sits inside a `split-stack`, each cell (the copy and the media) is its own `registration-frame` with no rules and all four registration marks, so the band reads as two frames, left and right, and every corner of each half is ticked, including both sides of the seam. `framed` adds the band's top and bottom rules around them; inside a `split-stack` the stack draws those. Below the split the same two frames stack, and their marks flank the horizontal seam
- `data-divided` mirrors the `divided` prop and is what draws the seam: the grid's own gap over a rule fill. With it off the grid closes the gap and the two cells meet on their own fills
- Below a 40rem band width the actions stack full width, one per line, as every band's phone actions do; from 40rem up they sit in one row at their own width and wrap when the row runs out
- Below the split a horizontal band is one column with the copy first, so reading order matches the argument regardless of `variant`; a vertical band honours `variant` at every width, and does it with grid `order` so the copy (which carries the actions) stays first in DOM and in tab order either way
- When neither `src` nor the `media` slot is given, the copy column spans the full width rather than leaving an empty half
- The media half is grounded on a `texture` the band paints itself: `texture` picks the material, `textureSize` its pitch and `textureFade` how it reaches zero before the cell's edges, so a transparent scene has something to sit on and the seam stays the only hard line. `texture="none"` leaves the cell bare; no media, no layer
- `data-align` mirrors the `align` prop; `start` spreads the copy column so the headline sits at the cell's top and the actions on its floor, `center` sets the stack on the cell's vertical middle and floors the actions all the same. The text stays flush with the leading edge either way
- An unsafe `mediaHref` (`javascript:`, `data:`, any non-web scheme, `//host`) counts as unset: no `data-media-href`, no link, and a click on the band follows nothing. So does a `mediaHref` on a band with no media (no `src` and no `media` slot): the link lives in the media cell, so give such a band its link in `actions`.
- A band carrying `mediaHref` is clickable as a whole: the pointer turns to `cursor-pointer`, and a click anywhere outside a control follows the URL: in a new tab with `Cmd`/`Ctrl` held (opened with `noopener,noreferrer`), and not at all while the reader is selecting text or when a consumer's own `click` listener called `preventDefault()`. Links and buttons inside the band keep their own destinations. The keyboard path is the media cell's link, so the band adds no tab stop
- Hovering a band carrying `mediaHref` lights every link in the `actions` slot as if it were hovered itself (its hover overlay shows and a trailing icon nudges forward) and pressing the band shows their active overlay, so the band and its action read as one target. Actions rendered as `<button>` are left alone

## Accessibility

- Keyboard map: none of its own, `Tab` reaches the controls placed in the `actions` slot, in DOM order, which is the copy column first at every width, then the media cell's link when `mediaHref` is set. When a link in the `actions` slot already points at `mediaHref`, the media cell's link takes `tabindex="-1"`, so one destination is one tab stop. The band-wide click is a pointer convenience over that link, not a second tab stop.
- ARIA: the headline is a real `h2` and the band is a `<section>` labelled by it; the image carries `alt`, and an image given no `alt` is marked `aria-hidden` rather than announced as an unnamed graphic. With `mediaHref` the link is laid over the media, named by `title`, and the media stays readable beside it, so a scene keeps its own label and its text never joins the link's name.
- Reduced motion: the two hover transitions carry `motion-reduce:transition-none` (the chevron) and `motion-reduce:before:transition-none` (the cell fill); nothing else moves.

## Right-to-left

- Icons: the call-to-action chevron mirrors (`rtl:-scale-x-100`).

## Examples

12 examples: Default, Media start, Sizes, Placeholder, Actions, Second action, Vertical, Undivided, Texture, Texture fade, Without texture, Media link. Each one with its summary and code: [media-split/examples.md](media-split/examples.md).
