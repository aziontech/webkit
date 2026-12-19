---
title: "Stats Section"
description: "The proof-by-numbers band of a marketing page: a framed row of big figures, each with its caption and optional prefix or unit, optionally opened by a section header with a supporting sentence and up to two buttons."
import: "@aziontech/ui/stats-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/stats-section
md_url: https://design.azion.run/components/stats-section.md
json_url: https://design.azion.run/components/stats-section.json
---

# Stats Section

> The proof-by-numbers band of a marketing page: a framed row of big figures, each with its caption and optional prefix or unit, optionally opened by a section header with a supporting sentence and up to two buttons. It is a page section: the site places it from a `{ _id: 'stats-section', props }` entry and binds `props` straight onto it, and it composes `module`, `module-header`, `registration-frame` and `stats`, which owns the figures' scale and layout. The frame draws a registration mark on all four corners.

- Import: `import StatsSection from '@aziontech/ui/stats-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [stats-section.json](stats-section.json)

## Usage

```vue
<script setup>
  import StatsSection from '@aziontech/ui/stats-section'
</script>

<template>
  <StatsSection
    title="Win more deals with Azion"
    title-align="split"
    size="large"
    :primary-action="{ label: 'Become a partner', href: 'https://example.com/partners', trailing: true }"
    :items="[
      { value: '100', suffix: '+', label: 'data centers' },
      { value: '30', suffix: 'ms', label: 'median latency' },
      { value: '100', suffix: '%', label: 'availability' }
    ]"
  />
</template>
```

## When to use

- Use StatsSection for a band of proof figures placed from page JSON.
- Rendering page JSON, or you need a whole band with no custom content: the section (`stats-section`). Building an SFC by hand, needing slots, or nesting inside another band: the primitive (`stats`).
- To state reach, scale or results in three to five figures right after a hero or a claim.
- To open a page block with a headline whose proof is the figures under it: set `title` and, when the block leads somewhere, `primaryAction`.

## When not to use

- For figures that need a quote or a logo beside them: use `network-section` or `logo-wall-section`.
- For a single figure inside another band: use `stats` directly.

## Do

- Keep `value` short and the unit in `suffix`, so the figure reads at a glance.
- Three to five items; more than that and the figures stop reading as a band.
- Use `title-align="split"` with `size="large"` when the headline is the statement and the figures back it up.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `kind` is now `titleAlign`; values: `centered` → `center`, `left` → `start`, `horizontal` → `split`.

## Related

- [stats](stats.md): the figure row this band frames.
- [network-section](network-section.md): the band that pairs claims with client outcomes.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `StatsSectionItem[]` | `[]` | The figures rendered as cells, in order; each item is `{ value, label, prefix?, suffix? }` where `value` is the figure, `label` its caption, and `prefix` / `suffix` the qualifier and unit set beside it. |
| `anchor` | `string` | `''` | In-page id set on the band so a `#hash` link can scroll to it. |
| `eyebrow` | `string` | `''` | Eyebrow above the headline; shown only with a title. |
| `title` | `string` | `''` | Headline over the figures; the band draws no header when empty. |
| `description` | `string` | `''` | Supporting sentence under the headline; shown only with a title. |
| `titleAlign` | `'start' \| 'center' \| 'split'` | `'center'` | Layout of the header: `center` stacks and centers it, `start` stacks it at the start edge, `split` sets the headline and its description in two columns. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Step of the headline on the heading scale. |
| `primaryAction` | `ModuleHeaderAction` | `undefined` | Large button in the header; `{ label, href, trailing?, target? }`. Shown only with a title, a label and a link. |
| `secondaryAction` | `ModuleHeaderAction` | `undefined` | Second, outlined button beside the first; `{ label, href, trailing?, target? }`. Shown only with a title, a label and a link. |

## States

- Visual states: `default`
- Visual state `with-header`: with a `title` the band opens on the shared section header (eyebrow, headline, description, and the primary and outlined secondary buttons), laid out by `titleAlign` and stepped by `size`; without one it is the bare figure row
- Frame: the figure row's registration frame draws a mark on all four corners
- Empty: when `items` is empty the band renders nothing, a proof band with nothing to prove is absent from the page

## Accessibility

- Keyboard map: Tab reaches the header buttons in order.
- ARIA: without a title the band is an unnamed `section`, and the figures' semantics (each figure paired with its caption) belong to `stats`; with a `title` the band is a region named by it, its one landmark, with the headline as its `h2`.

## Right-to-left

- Icons: none.
- Keyboard: the header buttons follow the reading order.

## Responsive

- Container queries: none of its own; `stats` makes each cell a size container and shrinks its figures to fit, so a figure never wraps.
- Narrow (below `md`): the figures stack as `stats` stacks them; the frame rules stay full width.
- Touch: the header buttons are large buttons.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the band to back a claim with a few headline figures, as the reach section of a marketing page places it: three figures, each with its unit as suffix and a caption beneath. A band with no items renders nothing at all.

File: `examples/stats-section/default.vue`

### Sizes

#### Sizes

The whole `size` scale side by side, to pick the step of the headline: `small` for a band deep in a page, `medium` (the default) for most bands, and `large` when the headline is the statement the figures back up. Only the header steps; the figures keep their own scale, and a band with no `title` has no header, so `size` changes nothing there.

File: `examples/stats-section/sizes.vue`
