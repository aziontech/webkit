---
title: "Competitor Comparison Section"
description: "The capability-by-capability comparison of Azion with one competitor on a migration landing page: a left section title over a framed table whose header row (the capability column, the Azion brand and the competitor lo…"
import: "@aziontech/ui/competitor-comparison-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/competitor-comparison-section
md_url: https://design.azion.run/components/competitor-comparison-section.md
json_url: https://design.azion.run/components/competitor-comparison-section.json
---

# Competitor Comparison Section

> The capability-by-capability comparison of Azion with one competitor on a migration landing page: a left section title over a framed table whose header row (the capability column, the Azion brand and the competitor logo) stays pinned while the page scrolls. Each category opens with a heading row; each cell is a support glyph (full, partial or none) named by a tooltip and by screen-reader text and keyed in a one-line legend above the table (each glyph with its label, for touch and keyboard readers who never see the tooltip), and a capability with a definition carries a `hint` glyph that opens it as a short note. It is a page section: the site places it from a `{ _id: 'competitor-comparison-section', props }` entry and binds `props` straight onto it, and it composes `module`, `module-header`, `registration-frame`, `brand`, `hint` and `tooltip`.

- Import: `import CompetitorComparisonSection from '@aziontech/ui/competitor-comparison-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [competitor-comparison-section.json](competitor-comparison-section.json)

## Usage

```vue
<script setup>
  import CompetitorComparisonSection from '@aziontech/ui/competitor-comparison-section'
</script>

<template>
  <CompetitorComparisonSection
    eyebrow="Comparison"
    title="How Azion compares with Cloudflare"
    caption="How Azion compares with Cloudflare"
    column-label="Capability"
    full-label="Full support"
    partial-label="Partial support"
    none-label="Not available"
    :competitor="{ name: 'Cloudflare' }"
    :groups="[
      {
        title: 'Security',
        rows: [
          {
            capability: 'Bot management',
            definition: 'Detecting and blocking automated traffic.',
            azion: 'full',
            competitor: 'partial'
          }
        ]
      }
    ]"
  />
</template>
```

## When to use

- Use CompetitorComparisonSection to compare Azion with one competitor, on an "Azion vs X" page, across a few categories of capabilities.

## When not to use

- To compare Azion's own plans or support tiers: use `plan-comparison-section`.
- For price cards with a billing-period toggle: use `pricing-plans-section`.

## Do

- Give every row a `definition`; the hint note is where a reader learns what the capability means.
- Pass the competitor's entry from `@aziontech/ui/assets/competitor-registry` (`competitor('Akamai')`): its `logo` and `logoLight` render on first paint, server render included.
- With only a `name`, the band looks the name up in the competitor registry once the page is interactive (the registry loads on demand, outside the band's bundle) and shows the name as text until then, or for a platform the registry does not hold.
- For a platform outside the registry, ship both `competitor.logo` (dark theme) and `competitor.logoLight` (light theme), or one file with its `artwork`.
- Set `anchor` when a page links to the table (`#compare`).
- Keep `caption` equal to the title; it is the table's accessible name.

## Related

- [plan-comparison-section](plan-comparison-section.md): the plan-by-plan matrix of Pricing.
- [tooltip](tooltip.md): names each support glyph on hover and focus.
- [third-party-logo](third-party-logo.md): draws the competitor's mark right on both themes.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `anchor` | `string` | `''` | In-page id set on the band so a hash link can target it. |
| `eyebrow` | `string` | `''` | Eyebrow above the section title. |
| `title` | `string` | `''` | Headline of the band, rendered by the section title as its `h2` and naming the band; no header renders when empty. |
| `caption` | `string` | `''` | Screen-reader caption naming the table. |
| `columnLabel` | `string` | `''` | Heading of the capability column. |
| `fullLabel` | `string` | `''` | Legend entry, tooltip and screen-reader text of a full-support cell. |
| `partialLabel` | `string` | `''` | Legend entry, tooltip and screen-reader text of a partial-support cell. |
| `noneLabel` | `string` | `''` | Legend entry, tooltip and screen-reader text of an unsupported cell. |
| `competitor` | `CompetitorComparisonSectionCompetitor` |  | **Required.** The platform compared with Azion; `{ name, logo?, logoLight?, artwork? }` where `logo` is the dark-theme file and `logoLight` the light-theme one. With only a `name`, the logo is taken from the competitor registry once the page is interactive, and the name is the column head until then or when the registry has no entry. |
| `groups` | `CompetitorComparisonSectionGroup[]` | `[]` | The categories, in order; each is `{ title, rows }` and a row is `{ capability, definition?, azion?, competitor? }` with each level `full`, `partial` or `none` (missing reads as `none`). |

## States

- Visual states: `default`
- A support cell is one of `full`, `partial` or `none`, mirrored on the glyph's `data-support`. Only `full` is coloured; `partial` and `none` stay neutral, told apart by their glyph and their label:

  | Level     | Glyph                | Colour                |
  | --------- | -------------------- | --------------------- |
  | `full`    | `az az-circle-check` | `var(--success-mark)` |
  | `partial` | `az az-circle-half`  | `var(--text-muted)`   |
  | `none`    | `az az-minus`        | `var(--text-muted)`   |

  Partial support is a property of the platform, not a problem that needs action, so it never takes the warning colour; an unsupported capability is a quiet dash, not a red cross.

- The competitor head is a `ThirdPartyLogo` (`data-testid="competitor-comparison-section__competitor-logo"`) whose `data-route` is `pair` (light/dark files), `single` (one file) or `wordmark` (the name as text: no logo and no registry entry, or before the registry loads)
- Not applicable: `loading`, `error`, `disabled`, `readonly`, `invalid`, `open`/`closed` (each hint owns its open state)
- Empty: when `groups` is empty the band renders nothing but its root, no header, no table

## Accessibility

- Keyboard map: `Tab` reaches each definition's hint glyph; `Enter` / `Space` opens its note and `Esc` closes it (owned by `hint`).
- ARIA: the band is a `<section>` named by its title (`aria-label`) when one is set; the table carries a `caption`, `scope="col"` heads, a `scope="colgroup"` head per category and a `scope="row"` head per capability, so each value is announced with its row and column. The glyphs are `aria-hidden` and every cell carries its level as `sr-only` text; the competitor logo is a `ThirdPartyLogo` named by the platform, inside a head cell that carries the same name.
- Never colour alone: each level has its own glyph and its label as tooltip and `sr-only` text, and the legend above the table pairs each glyph with its label for every reader.

## Right-to-left

- Icons: the support glyphs and the info glyph are not mirrored; logos are never mirrored.
- Keyboard: `Tab` order follows the DOM.
- User data: the competitor name drawn as a wordmark is wrapped in `dir="auto"` by `ThirdPartyLogo`.

## Responsive

- Container queries: none; below `sm` the head row names the two platforms in `text-label-sm` text instead of their logos, which would shrink past legibility; from `sm` the logos show at one optical height: the Azion wordmark at 16 px and the competitor's logo (a symbol beside a smaller word) in a 20 px box, then 24 px and 32 px from `md`, so the two names read at the same size.
- Narrow: the capability column keeps its text, the two platform columns narrow to their glyphs; the hint glyph sits in the text flow, held to the capability's last word, so it follows the last line of a wrapped label instead of drifting to the cell edge.
- Touch: the hint glyph is a secondary affordance next to the capability name; its touch target grows on a coarse pointer.
- Reflow: no horizontal scroll at 320 px; the head row stays pinned under the site header at `top: var(--layout-sticky-top)` (the header height by default; `0` inside a scroller with no header above it, so the head row never covers the first category at rest).

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `competitorComparisonSection.about` | `About {capability}` | — |

- The column and level labels (`columnLabel`, `fullLabel`, `partialLabel`, `noneLabel`), the caption and every capability are content the page passes.
- Formatting: none.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the band to compare Azion with one competitor, as the Cloudflare migration guide does: six categories, each capability with a definition behind its info button and a support glyph per platform. The header row stays pinned while the page scrolls. A band with no groups renders nothing at all.

File: `examples/competitor-comparison-section/default.vue`

### Registry

Give the competitor by `name` alone when it is in the competitor registry: once the page is interactive the band takes Fastly's light and dark logos from the registry, which loads on demand outside the band's bundle. `anchor="compare"` makes the band the target of a `#compare` link.

File: `examples/competitor-comparison-section/registry.vue`
