---
title: "Network Section"
description: "The infrastructure band of a marketing page: a tall framed panel with the world network map drawn behind a small start-aligned title, a claims eyebrow and a row of claim chips, closed by a floor of client outcomes (a…"
import: "@aziontech/ui/network-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/network-section
md_url: https://design.azion.run/components/network-section.md
json_url: https://design.azion.run/components/network-section.json
---

# Network Section

> The infrastructure band of a marketing page: a tall framed panel with the world network map drawn behind a small start-aligned title, a claims eyebrow and a row of claim chips, closed by a floor of client outcomes (a quote with its highlights and, when given, the client's mark), benefits (a topic each) or stats (headline figures).

- Import: `import NetworkSection from '@aziontech/ui/network-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [network-section.json](network-section.json)

It is a page section: the site places it from a `{ _id: 'network-section', props }` entry and binds `props` straight onto it, and it composes `module`, `registration-frame`, `network-map`, `module-header`, `card-grid`, `quote`, `feature-item` and `stats`. `variant` picks the floor: `outcomes` renders the quotes on one column per entry, two at least, four at most; `benefits` renders the topics on up to three columns, balanced so every row is full; `stats` renders the figures as a `stats` row. The band above is the same for those three. `globe` is the reach layout instead: a large centered title with its `description` over a stage where a dotted globe turns, only its top showing, with the `benefits` shown one at a time over it, each in its own spot on the stage; when `outcomes` are given, they close the band under the stage as the same floor of client quotes and marks the `outcomes` layout draws. The whole `globe` layout (stage, cards, pause control and the globe) is one private part, loaded in its own chunk only when `variant` is `globe`, so the other three layouts carry none of it. The globe is a canvas private to this section, with its land rows, network nodes and hub cities in the section's `lib/`. It is not `assets/spinning-globe`: that globe draws `network-map`'s data center tiers and eases to a stop as a scene, while this one is the reach art the site's design defines (an unbroken turn under a tilted, rolled axis, only its top on the stage, pulsing hub cities over a finer node field), and the design owner asked for it to live in this section alone. Its node and hub lists are the art's, not the network's figures, which the claims and the copy state.

On this page: [Usage](#usage) · [When to use](#when-to-use) · [When not to use](#when-not-to-use) · [Do](#do) · [Common mistakes](#common-mistakes) · [Related](#related) · [API](#api) · [Assets](#assets) · [States](#states) · [Accessibility](#accessibility) · [Right-to-left](#right-to-left) · [Responsive](#responsive) · [Internationalization](#internationalization) · [Examples](#examples)

## Usage

```vue
<script setup>
  import NetworkSection from '@aziontech/ui/network-section'
</script>

<template>
  <NetworkSection
    anchor="network"
    eyebrow="Region: Earth."
    title="One distributed infrastructure without the complexity of managing, securing and scaling it"
    claims-eyebrow="Built around your users. Distributed around your data."
    :claims="[
      '100+ data centers',
      '100+ Tbps network capacity',
      '30 ms median latency',
      { label: '99.99% uptime SLA', mobile: false }
    ]"
    :outcomes="[
      {
        logo: '/logos/dafiti.svg',
        logoAlt: 'Dafiti',
        logoTreatment: 'monochrome',
        text: '86% faster load times, with a 45% cost reduction in data transfer.',
        highlights: ['86% faster load times', '45% cost reduction']
      },
      {
        logo: '/logos/renner.svg',
        logoAlt: 'Renner',
        logoTreatment: 'color',
        text: '67% saved on data transfer, even during massive traffic spikes.',
        highlights: ['67% saved']
      }
    ]"
  />
</template>
```

## When to use

- To state the network's reach with figures and back it with client results, product benefits or headline figures.

## When not to use

- For figures alone, without the map band: use `stats-section`.
- For a logo wall with one quote: use `logo-wall-section`.

## Do

- Four short `claims`; they are chips, not sentences. Give a claim as `{ label, mobile: false }` to keep it to the medium breakpoint and up when the phone band has room for fewer chips.
- Two to four `outcomes`: the floor sets one column per entry, so it closes the grid; a fifth entry wraps to a second row.
- Three `benefits` (or six), each a short `title`, a `description` and a required `icon` (an Azion icon class) that leads the topic; each renders as a topic with its title as an `h3`.
- Three `benefits` on the `globe` layout, one for each spot on the stage (top start, middle end, bottom start); they rotate every `autoplayInterval` milliseconds, so keep each description to one or two sentences.
- Give the `globe` layout two to four `outcomes` to close it with the client figures and their marks under the stage, as on the `outcomes` floor; the benefits stay in the cards.
- Four `stats` on the `stats` floor, each a `value` and a `label`, with an optional `prefix` and `suffix`.
- Give the band an `anchor` when a page links to it with a `#hash`.
- Leave `logo` out of an outcome when the site shows the figure alone; the cell then renders no mark row.
- Use `logoTreatment: 'monochrome'` for a dark mark that must invert in the dark theme; leave `color` for a colour mark.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `lead` is now `claimsEyebrow`.
- `kind` is now `variant`.

## Related

- [network-map](network-map.md): the animated map behind the copy.
- [quote](quote.md) / `feature-item`: the cell types of the `outcomes` and `benefits` floors.
- [stats](stats.md): the row the `stats` floor renders.
- `assets/spinning-globe`: the settling world globe of the site's scenes, drawn from `network-map`'s data center tiers; the `globe` layout draws its own reach globe instead.
- [article-highlight-section](article-highlight-section.md) / `quote-tabs`: the same autoplay with a visible pause control.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `'outcomes' \| 'benefits' \| 'stats' \| 'globe'` | `'outcomes'` | Which layout the band takes: `outcomes` closes the map band with the client quotes, `benefits` with the benefit topics on up to three columns, `stats` with the headline figures; `globe` is the reach layout, a centered title over a turning globe with the benefits shown one at a time, closed by the outcomes floor when there are outcomes. |
| `anchor` | `string` | `''` | In-page id set on the band so a `#hash` link can scroll to it. |
| `eyebrow` | `string` | `''` | Eyebrow above the headline. |
| `title` | `string` | `''` | Headline of the band, rendered by the small section title as its `h2` (the large centered one on the `globe` layout); the band renders nothing when empty. |
| `description` | `string` | `''` | Supporting sentence under the headline on the `globe` layout. |
| `claimsEyebrow` | `string` | `''` | Eyebrow-set line above the claims. |
| `claims` | `(string \| NetworkSectionClaim)[]` | `[]` | Short figures rendered as chips under the claims eyebrow, in order; each is a string or `{ label, mobile? }`, where `mobile: false` hides the chip below the medium breakpoint. |
| `outcomes` | `NetworkSectionOutcome[]` | `[]` | Client results for the `outcomes` floor, in order, one column each up to four, which also closes the `globe` layout under its stage; each is `{ logo?, logoAlt?, logoTreatment?, text, highlights? }` where `logo` is the mark URL (the cell renders no mark without it), `logoAlt` names the client, `logoTreatment` is `'monochrome'` or `'color'` (`ThirdPartyLogoTreatment` without `knockout`), and `highlights` are the phrases of `text` set in the accent. |
| `benefits` | `NetworkSectionBenefit[]` | `[]` | Topics for the `benefits` floor, in order, on up to three columns balanced so every row is full, and the cards the `globe` layout shows one at a time; each is `{ title, description, icon }`, rendered as a topic led by its glyph whose title is an `h3`. |
| `stats` | `NetworkSectionStat[]` | `[]` | Figures for the `stats` floor, in order, rendered by `stats`; each is `{ value, label, prefix?, suffix? }`. |
| `autoplayInterval` | `number` | `4500` | Milliseconds each card stays on the `globe` layout before the next one replaces it. |

## Assets

- Backdrops: every valid name is in [backdrops.md](../foundations/backdrops.md) (MCP `list_assets({ kind: "backdrops" })`). An unknown variant falls back to the component default.

## States

- Visual states: `default`
- `data-variant` mirrors the `variant` prop and selects the layout (`outcomes`, `benefits`, `stats` or `globe`)
- Globe layout props: it draws `eyebrow`, `title`, `description`, `benefits`, `outcomes` and `autoplayInterval`, and ignores `claimsEyebrow`, `claims` and `stats`; the outcomes close the band under the stage as the `outcomes` floor, one column per entry; the other three layouts ignore `description` and `autoplayInterval`
- Globe stage: the globe enters (fades in and grows from 96 %) once a fifth of the stage is on screen, carrying `data-in-view`, and loses it when the stage leaves the screen entirely; it turns one full turn every 40 seconds while it is near the viewport, and stops off screen and under reduced motion
- Globe cards: one benefit card at a time, keyed by its title; `data-spot` (`0`, `1` or `2`, the card index modulo 3) places it from the large breakpoint up: top start, middle end, bottom at 16 % from the start; the card advances every `autoplayInterval` milliseconds while the stage is on screen, the pointer is outside it, reduced motion is off and there are two benefits or more
- Autoplay: with two benefits or more and no reduced-motion preference, `data-autoplay` is set on the stage while the rotation runs; an outlined small `IconButton` at the stage's top end ("Pause rotation" / "Resume rotation", `az-pause` / `az-play`) holds and resumes both the card rotation and the globe's turn, and `data-paused` marks the stage while the reader holds it; pointer hover over the stage or a `:focus-visible` element inside it holds the rotation too, and leaving resumes it
- One benefit: its card shows at the first spot and stays; there is no rotation and no pause control
- Globe layout with no `benefits`: the stage renders the globe alone, with no card and no pause control
- Empty: when `title` is empty the band renders nothing; when the selected floor's array is empty the band renders without a floor
- An outcome without `logo` renders its quote with no mark row
- The `benefits` floor is `card-grid`'s `balanced` layout with `columns: 3`, so three benefits fill one row and four split 2 × 2; every benefit is a `feature-item` with an `h3`, led by its `icon` glyph
- The `stats` floor is a `stats` row under a rule; `stats` picks its own column count so no cell is left empty
- Anchor: the root carries `id` = `anchor` when set, with a scroll margin so a `#hash` jump clears a sticky header
- The map renders twice: a faded world parked at the top inline end (top right, fading to the left; top left, fading to the right under `dir="rtl"`, so the unmirrored geography always faces away from the copy) from the medium breakpoint up, a centered masked world below it, framed close on the network (`scale` 3.3); both are `network-map`'s own animation

## Accessibility

- Keyboard map: none on the outcomes, benefits and stats layouts; on the `globe` layout `Tab` reaches the pause control and `Enter` / `Space` toggles it.
- ARIA: the band is a `<section>` named by its title (`aria-label`); the headline is the section title's `h2`; the claims are a real list; the maps are decorative and hidden from assistive technology by `network-map`; each outcome's mark carries the client name as `alt`; benefit topics are `h3`s; the `stats` floor is `stats`, one `figure` per stat with its label as the caption. A claim hidden below the medium breakpoint is `display: none` there, so assistive technology skips it too.
- Globe layout: the globe canvas is decorative and hidden from assistive technology. The rotating card is hidden from assistive technology too; every benefit is also rendered, in order, as a visually hidden list of topics with `h3` titles, so a screen reader reads all of them once and nothing is announced as the cards change (no live region of its own). Autoplay (WCAG 2.2.2): a visible pause control stops and resumes the rotation and the globe's turn for keyboard, touch and screen-reader users; the rotation also holds while the pointer is over the stage or keyboard focus is inside it and while the stage is off screen, and never runs under `prefers-reduced-motion: reduce`.

## Right-to-left

- Layout: logical utilities and the composed components' own mirroring, so the network map, title, chips and floor fill from the inline start.
- User text: each claim chip and the benefit card and hidden benefit list of the `globe` layout carry `dir="auto"`, so a claim or a benefit written in the other direction keeps its own; the title, description and outcome text render through `module-header` and `quote`, which follow the page direction.
- Icons: action chevrons mirror (owned by `button`).
- Globe layout: the card spots use logical insets (top start, middle end, bottom at 16 % from the start), so they mirror; the pause control sits at the stage's top end. The globe canvas is geography: it is not mirrored and its turn keeps its direction. Benefit icons are not directional and do not mirror.
- Keyboard: unchanged.

## Responsive

- Below medium the map is drawn as a strip under the copy (the full-height map column is hidden); from medium the map sits behind the copy, its fade widened between medium and large.
- The floor follows `card-grid`: outcomes take one column per entry, benefits up to three, stats the `stats` row.
- Globe layout: the stage is `clamp(16rem, 44dvh, 22rem)` tall below large and `clamp(20rem, 60dvh, 38rem)` from large; the globe radius is 42 % of the stage width below 960 px and 32 % from it, capped by the stage height, so only its top shows. Below large the card sits under the globe, full width, over an invisible stack of every benefit card in the same grid cell, so the band keeps the height of its tallest card and the page under it never jumps as the cards change; from large it floats over the stage at its spot, at most `max-w-sm` wide, and the stack is not drawn. A spot-1 card starts at 34 % of the stage and a spot-2 card is anchored to its foot, so with one- or two-sentence descriptions a card stays inside the 20rem minimum stage. The spots follow the viewport `lg` breakpoint and the radius the stage width: the band is a page section that always spans the page column, so its width tracks the viewport. The stage reflows at 320 px and at 200 % zoom with the card under the globe; touch readers pause with the control, since hover does not exist there.
- No horizontal scroll at 320 px.

## Internationalization

- Every visible string arrives through props, except the pause control's accessible name on the `globe` layout, read from the shared catalog:

| Key | en | Interpolation |
| --- | --- | --- |
| `common.pauseRotation` | `Pause rotation` | — |
| `common.resumeRotation` | `Resume rotation` | — |

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use `outcomes`, the default, to close the map band with proof from clients: the region overline, the headline and lead over the world map, four claim chips, and a floor of four client quotes with their marks, one column each. The map, title, lead and claims above the floor are the same in `outcomes`, `benefits` and `stats`. A band with no title renders nothing at all.

File: `examples/network-section/default.vue`

#### Benefits

Use `benefits` when the band closes on what the network does for the reader rather than on client figures: three benefit topics in one row, each with its icon, under the same map, title, lead and claims.

File: `examples/network-section/benefits.vue`

#### Stats

Use `stats` to close the band with four headline figures. Here one claim stays to wider screens (`mobile: false`) so the narrow band keeps three, and the band carries an `anchor` for in-page links.

File: `examples/network-section/stats.vue`

#### Globe

Use `globe` for the reach layout: a centered title and description over the dotted globe, with three benefits shown one card at a time in their spots, each staying six seconds (`autoplayInterval`). The pause control at the stage's top end holds the cards and the globe's turn; under reduced motion the globe is still and the first card stays.

File: `examples/network-section/globe.vue`

### Layout

#### Columns

Check how many entries a floor can take before you fill it. The `outcomes` floor takes one column per entry, two at least and four at most: two, three and four outcomes. The `benefits` floor balances up to three columns: three benefits fill one row, four split 2 × 2.

File: `examples/network-section/columns.vue`
