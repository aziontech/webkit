---
title: Hero
description: "The opening band of a page: a full-bleed section spanning the whole viewport width whose copy is centered in a capped column, optionally filling one screen and optionally carrying a decorative backdrop behind it."
import: "@aziontech/ui/hero"
structure: composition
stability: ga
url: https://design.azion.run/components/hero
md_url: https://design.azion.run/components/hero.md
json_url: https://design.azion.run/components/hero.json
---

# Hero

> The opening band of a page: a full-bleed section spanning the whole viewport width whose copy is centered in a capped column, optionally filling one screen and optionally carrying a decorative backdrop behind it. It is the top layer of the page language and the owner of the page's first rule: the bottom hairline every column below it hangs from. `Hero.Title` is the copy block it centers.

- Import (dot notation): `import Hero from '@aziontech/ui/hero'`
- Root only (tree-shakeable): `import HeroRoot from '@aziontech/ui/hero-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, site pages (page JSON)
- API as JSON: [hero.json](hero.json)

## Usage

```vue
<script setup>
  import Hero from '@aziontech/ui/hero'
  import Button from '@aziontech/ui/button'
</script>

<template>
  <Hero
    variant="screen"
    max-width="site"
    texture="dots"
    texture-fade="bottom"
  >
    <Hero.Title
      align="center"
      eyebrow="Edge platform"
      title-highlight="Build anything."
      title="Run it everywhere."
      description="Ship applications, security and observability from one platform."
    >
      <template #actions>
        <Button label="Start for free" />
        <Button
          variant="outline"
          label="Talk to sales"
        />
      </template>
    </Hero.Title>
  </Hero>
</template>
```

The standalone imports stay available and are the tree-shaking path: `@aziontech/ui/hero-root` for the band alone, `@aziontech/ui/hero-title` for the copy block alone.

## When to use

- Use the Hero primitive only in a hand-built SFC that needs slots HeroSection does not offer.
- Rendering page JSON, or you need a whole band with no custom content: the section (`hero-section`). Building an SFC by hand, needing slots, or nesting inside another band: the primitive (`hero`).
- As the opening band of a marketing, hub or documentation page.
- Whenever a band must span the window while its copy stays on the page's measure.
- For any band that carries a decorative backdrop behind its content.
- With `variant="screen"` when the opening should measure exactly one viewport.

## When not to use

- For a marketing page opening placed from page JSON: use `hero-section` (or `hero-form-section` for a lead form).
- For the framed column of bands below the opening: use `container`.
- For one band inside that column: use `module`.
- For a section header further down the page: use `module-header`, which renders an `h2`.
- For a mid-page announcement: use `call-to-action` with `variant="announcement"`; for the closing ask: use `call-to-action`.
- For a copy-and-media pairing that is not the page opening: use `media-split`.

## Do

- One `Hero` per page. It owns the `h1` through `Hero.Title`, and a second breaks the document outline.
- Pass `variant="screen"` for an opening band that should measure one screen, and declare the sticky bar's height as `--hero-banner-offset` so the band still measures exactly one screen beneath it.
- Put the backdrop in the `background` slot rather than on the band's own class: the slot renders beneath the content layer and is already marked decorative.
- Turn `padded` off when the slotted content owns its block rhythm; the inline inset is not optional, because it is the band inset every band below also applies: the content column is the same box a `Container` of the same `maxWidth` draws (its frame line is the page boundary the bar above the band also reads), and the copy starts `--spacing-xl` inside it, on the same edge as a `Module` title and body below.
- Set the band's air with `size`, never with a padded wrapper around the copy: `large` is the opening a page leads with, and the rhythm is the same above and below so the copy and the media sit on the band's vertical centre.
- Keep `titleHighlight` to the opening phrase of the headline: it is the same sentence, only painted differently.
- Put the calls to action in `Hero.Title`'s `actions` slot; it stacks them full-width on narrow screens, which is what makes a hero button a comfortable thumb target.
- Set `mediaAlign="end"` when the media should close on the same vertical line as the frames below the band; leave it `center` when the media is a self-contained object that reads best balanced in its column.
- Reach for `floorTexture` rather than wiring a texture into the `bottom` slot by hand: the window is a fixed cell, so the band already carries the ink and the horizontal falloff fitted to it, and a hand-fitted copy of that drifts.
- Leave the `media` slot out entirely rather than filling it with decoration: a band with one column and a strong statement beats one with a stock image.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `carousel` is now `marquee`.
- `carouselMarks` is now `marqueeMarks`.
- `carouselLabel` is now `marqueeLabel`.
- `align` values: `top` → `start`, `bottom` → `end`.
- `kind` is now `variant`.
- `ticker` is now `marquee`.
- `tickerLabel` is now `marqueeLabel`.
- `tickerMarks` is now `marqueeMarks`.

## Related

- [container](container.md): the framed column below it; this band's `border-b` is that column's top edge.
- [module](module.md): the brick stacked inside that column.
- [texture](texture.md): the backdrop the `texture` and `floorTexture` props paint, at the pitch `textureSize` and `floorTextureSize` set; reach for the `background` slot only when the layer needs more than variant, size and fade.
- [media-split](media-split.md): the same copy-beside-media shape at section scale, rendering an `h2`.
- [call-to-action](call-to-action.md): the mid-page announcement band (`variant="announcement"`) and the closing ask.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `'band' \| 'screen'` | `'band'` | Height of the band; `screen` fills one viewport minus `--hero-banner-offset`. |
| `maxWidth` | `'3xl' \| '4xl' \| '5xl' \| '6xl' \| '7xl' \| 'site' \| 'full'` | `'7xl'` | Width the inner column is capped at; `site` is the marketing measure, `full` keeps only the inset. |
| `bordered` | `boolean` | `true` | Draw the band's bottom rule, which is the top edge of whatever follows it. |
| `padded` | `boolean` | `true` | Apply the band's own vertical rhythm. The inline inset is always applied. |
| `size` | `'medium' \| 'large'` | `'medium'` | Vertical rhythm the band applies when `padded`, equal above and below; `large` is the opening a page leads with. |
| `texture` | `'dots' \| 'grid' \| 'lines' \| 'dither' \| 'pixelate' \| 'none'` | `'none'` | Paint this texture behind the band's content; `none` leaves the backdrop to the `background` slot. |
| `textureSize` | `'small' \| 'medium' \| 'large'` | `'medium'` | Pitch of the tiling the `texture` prop paints — how far apart its cells sit. |
| `textureFade` | `'none' \| 'top' \| 'bottom' \| 'left' \| 'right' \| 'edges' \| 'vignette'` | `'none'` | Fade applied to the layer the `texture` prop paints. |
| `floorTexture` | `'dots' \| 'grid' \| 'lines' \| 'dither' \| 'pixelate' \| 'none'` | `'none'` | Paint this texture standing on the band's floor, filling the `bottom` window under the brand strip. |
| `floorTextureSize` | `'small' \| 'medium' \| 'large'` | `'medium'` | Pitch of the tiling the `floorTexture` prop paints — how far apart its cells sit. |
| `align` | `'start' \| 'center' \| 'end'` | `'center'` | Where the content column sits vertically when the band fills a screen (`start` is the top, `end` the bottom). |
| `mediaAlign` | `'center' \| 'end'` | `'center'` | Where the `media` slot sits in its column: `center` balances it in the column, `end` sets its end edge on the container boundary, past the inline inset, from `md` up. |
| `offset` | `string` | `''` | Height of the fixed chrome above the band, subtracted from the viewport when `variant` is `screen`; any CSS length. |
| `bottomHeight` | `string` | `''` | Height of the window under the content, where the brand strip and the floor texture stand; a CSS length, never a percentage (it collapses the window). |
| `marquee` | `boolean` | `false` | Stand the brand marquee on the band's floor, under the `bottom` window. |
| `marqueeMarks` | `string[]` | `[]` | Registry names of the marks the marquee shows, in order. |
| `marqueeLabel` | `string` | `''` | Eyebrow above the brand marquee, stating the claim the marks make. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The band's copy, centered in the capped column above the backdrop; usually one `Hero.Title`. |
| `media` | — | Screenshot, diagram or form set beside the copy from `md` up. When filled, the content column becomes two equal halves from `md` up and the copy keeps the leading one; the `Hero.Title` `maxWidth` caps the copy inside its half. |
| `background` | — | Decorative backdrop rendered full-bleed beneath the content; marked `aria-hidden`. |
| `top` | — | Decorative asset window overlaying the band's top edge; clips its child, which may be larger than the window and offset inside it. It claims no space, so content still centres on the band. |
| `bottom` | — | Asset window standing on the band's floor; clips its child, which may be larger than the window and offset inside it. It is real content, so it **reserves its height** and `align` centres the copy in what is left. It shares the floor with the `marquee` strip, which stands under it. `floorTexture` fills this same window when the asset is one of the system's textures. |

The root `Hero` owns the band: the full-bleed section, the capped column, the bottom rule, the backdrop and asset windows, and the one-screen height. `Hero.Title` owns the copy block placed in its default slot. There is no shared state between them: the band is a layout shell and the copy block is self-contained, so nothing is provided or injected and the consumer wires nothing. Member names mirror this component's anatomy; the band has no `data-state="open|closed"`, so it has no `Trigger` or `Content`.

### Hero.Title

Import: `import HeroTitle from '@aziontech/ui/hero-title'`

the page's leading statement: overline, `h1` with an optionally accented opening phrase, supporting paragraph and the actions row. Renders a `header`, so it carries the band's document outline.
- Props: `title` (`string`, required): headline of the page, rendered as the page's `h1`; `titleHighlight` (`string`, `''`): opening phrase of the headline, painted in the brand accent, reading as one sentence with `title`; `description` (`string`, `''`): supporting sentence under the headline, overridden by the default slot, running to the block's own width and set one step further from the headline than the rest of the block; `eyebrow` (`string`, `''`): short uppercase overline rendered above the headline, always closed by the blinking cursor, wrapping to the block's width instead of overflowing it; `eyebrowPrefix` (`HeroTitleEyebrowPrefix` = `'' | '//' | '<>' | '</>'`, `''`): mark set before the eyebrow label, empty renders the label alone; `align` (`HeroTitleAlign` = `'start' | 'center'`, `'start'`): where the whole block aligns, at every width. `mobileAlign` (`HeroTitleAlign`, `undefined`): where the whole block aligns below `md` only, where a band with `media` stacks the copy above it; unset, it follows `align`. `size` (`HeroTitleSize` = `'medium' | 'large'`, `'medium'`): headline scale, medium steps one rung below large. `maxWidth` (`HeroTitleWidth` = `'lg' | 'xl' | '2xl' | '3xl' | '4xl'`, `'4xl'`): width the whole block (headline, paragraph and actions) is capped at; beside a `media` slot the block is capped inside its half of the band. `sticky` (`boolean`, `false`): keep the block pinned beneath the fixed chrome while the column beside it scrolls, from the large breakpoint up.
- Events: _none_.
- Slots: `default`: description body, replacing the `description` prop when provided; `actions`: the page's leading calls to action, stacked full-width while the title's container is narrower than `@2xs` (300 px, so a 390 px phone keeps the row and a 320 px one stacks) and laid out in a row from it.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `string` |  | **Required.** Headline of the page, rendered as the page's `h1`. |
| `titleHighlight` | `string` | `''` | Opening phrase of the headline, painted in the brand accent; reads as one sentence with `title`. |
| `description` | `string` | `''` | Supporting sentence under the headline; overridden by the default slot. |
| `eyebrow` | `string` | `''` | Short uppercase overline rendered above the headline. |
| `eyebrowPrefix` | `'' \| '//' \| '<>' \| '</>'` | `''` | Mark set before the eyebrow label; empty renders the label alone. |
| `align` | `'start' \| 'center'` | `'start'` | Where the whole block — copy, headline and actions — aligns, at every width. |
| `mobileAlign` | `'start' \| 'center'` | `undefined` | Where the whole block aligns below the medium breakpoint only, where a band with media stacks the copy above it; unset, it follows align. |
| `size` | `'medium' \| 'large'` | `'medium'` | Headline scale; medium steps one rung below large. |
| `maxWidth` | `'lg' \| 'xl' \| '2xl' \| '3xl' \| '4xl'` | `'4xl'` | Width the copy block — headline, paragraph and actions — is capped at. |
| `sticky` | `boolean` | `false` | Keep the block pinned beneath the fixed chrome while the column beside it scrolls, from the large breakpoint up. |

## Assets

- Brand marks: every valid name is in [brand-marks.md](../foundations/brand-marks.md) (MCP `list_assets({ kind: "brandMarks" })`). An unknown name is not drawn as a mark: `Marquee` prints it as a typographic wordmark, the quote components show no mark.
- Backdrops: every valid name is in [backdrops.md](../foundations/backdrops.md) (MCP `list_assets({ kind: "backdrops" })`). An unknown variant falls back to the component default.

## States

- `data-variant` carries the band's height mode (`band` or `screen`)
- `data-width` carries the resolved width key
- `data-bordered` present when the bottom rule is drawn
- `data-padded` present when the band applies its own vertical rhythm
- `data-size` carries the rhythm key (`medium` or `large`); it takes effect only with `data-padded`, and the same step applies above and below the content, so the copy and the media sit on the band's vertical centre
- `data-media` present when the `media` slot is filled and the content column is split into two equal halves from `md` up, the copy leading and the media trailing; stacked below `md`
- `data-media-align` carries where the `media` slot sits in its column (`center` or `end`); it takes effect only with `data-media`. With `end`, from `md` up, the media cell extends through the end-side inline inset so its end edge lands on the container boundary (the same line the frames of the section below draw) and media narrower than the cell is set against that edge. Stacked below `md`, the media keeps the inset
- `data-align` carries where the content column sits vertically in a `screen` band. The column takes the band's leftover height, (`start`, `center` or `end`), so `center` is the centre of the space actually available: a `bottom` asset reserves its height and the copy centres above it, while a `top` asset overlays and claims none
- Texture behind text only: the backdrop (`data-slot="hero-backdrop"`, under the `texture` prop and the `background` slot) spans the content and the floor by default, so dots run under a console window or a command in the `bottom` window. When a window holds content marked `data-plain-ground` (a chart, `FlowDiagram`, `StatTile`, `Tracker` or a page-JSON content scene) outside an opaque `data-opaque` ground, the backdrop keeps clear of it: with the mark in the `bottom` window (`data-slot="hero-bottom"`) it stops at that window's top edge, so the dots stay behind the copy and end above the diagram; with the mark in the `top` window (`data-slot="hero-top"`) or the `media` cell (`data-slot="hero-media"`), which share the content's area, the band draws no backdrop at all. The floor texture drops itself beside the same mark
- The backdrop sets `--texture-fade-lead: transparent`, so a `top` / `bottom` fade on the `texture` layer (or on a `texture` in the `background` slot) ramps in from zero at its leading edge as well as fading out: the opening band sits under the site header, and the texture must clear it. Outside a hero the same fades stay single
- The floor holds the `bottom` window and the `marquee` strip in one block, so a single ground covers both: `--hero-banner-floor-bg` (transparent by default) paints it, which is how a design plinths the floor a shade off the band's own canvas
- `marquee` loads the strip on demand, so a band without one pulls in neither the strip nor its mark registry; with no `marqueeMarks` the band draws no strip and no `marqueeLabel`
- `marqueeLabel` names what the strip is evidence of; left empty the marks stand alone, which is the right register when the band's copy has already said it

## Accessibility

- Keyboard map: none: the band is not focusable; `Tab` order is decided entirely by the slotted content.
- ARIA: the root renders a `section` and adds no role; the backdrop and the top asset window are wrapped `aria-hidden="true"` so decoration never reaches the accessibility tree. `Hero.Title` renders a `header` holding the page's single `h1`.

## Examples

19 examples: Default, Screen, Sizes, Widths, Texture dots, Texture grid, Texture lines, Texture dither, Texture pixelate, Background, Asset windows, Carousel, Media, Media mobile centered, Alignment, Page language, Banner background, Banner top, Banner media. Each one with its summary and code: [hero/examples.md](hero/examples.md).
