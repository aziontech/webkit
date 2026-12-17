# Competitor Comparison Section

> The capability-by-capability comparison of Azion with one competitor on a migration landing page: a left section title over a framed table whose header row (the capability column, the Azion brand and the competitor logo) stays pinned while the page scrolls. Each category opens with a heading row; each cell is a support glyph (full, partial or none) named by a tooltip and by screen-reader text and keyed in a one-line legend above the table (each glyph with its label, for touch and keyboard readers who never see the tooltip), and a capability with a definition carries a `hint` glyph that opens it as a short note. It is a page section: the site places it from a `{ _id: 'competitor-comparison-section', props }` entry and binds `props` straight onto it, and it composes `module`, `module-header`, `registration-frame`, `brand`, `hint` and `tooltip`.

- Import: `import CompetitorComparisonSection from '@aziontech/ui/competitor-comparison-section'`
- Category: section · Surface: site · Structure: monolithic
- API as JSON: [competitor-comparison-section.json](competitor-comparison-section.json)

## When to use

- Use CompetitorComparisonSection to compare Azion with one competitor, on an "Azion vs X" page, across a few categories of capabilities.

## Do

- Give every row a `definition`; the hint note is where a reader learns what the capability means.
- Pass the competitor's entry from `@aziontech/ui/assets/competitor-registry` (`competitor('Akamai')`): its `logo` and `logoLight` render on first paint, server render included.
- With only a `name`, the band looks the name up in the competitor registry once the page is interactive (the registry loads on demand, outside the band's bundle) and shows the name as text until then, or for a platform the registry does not hold.
- For a platform outside the registry, ship both `competitor.logo` (dark theme) and `competitor.logoLight` (light theme), or one file with its `artwork`.
- Set `anchor` when a page links to the table (`#compare`).
- Keep `caption` equal to the title; it is the table's accessible name.

## Don’t

- To compare Azion's own plans or support tiers: use `plan-comparison-section`.
- For price cards with a billing-period toggle: use `pricing-plans-section`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [plan-comparison-section](plan-comparison-section.md): the plan-by-plan matrix of Pricing.
- [tooltip](tooltip.md): names each support glyph on hover and focus.
- [third-party-logo](third-party-logo.md): draws the competitor's mark right on both themes.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `anchor` | `string` | `''` | false | In-page id set on the band so a hash link can target it. |
| `eyebrow` | `string` | `''` | false | Eyebrow above the section title. |
| `title` | `string` | `''` | false | Headline of the band, rendered by the section title as its `h2` and naming the band; no header renders when empty. |
| `caption` | `string` | `''` | false | Screen-reader caption naming the table. |
| `columnLabel` | `string` | `''` | false | Heading of the capability column. |
| `fullLabel` | `string` | `''` | false | Legend entry, tooltip and screen-reader text of a full-support cell. |
| `partialLabel` | `string` | `''` | false | Legend entry, tooltip and screen-reader text of a partial-support cell. |
| `noneLabel` | `string` | `''` | false | Legend entry, tooltip and screen-reader text of an unsupported cell. |
| `competitor` | `CompetitorComparisonSectionCompetitor` | `—` | true | The platform compared with Azion; `{ name, logo?, logoLight?, artwork? }` where `logo` is the dark-theme file and `logoLight` the light-theme one. With only a `name`, the logo is taken from the competitor registry once the page is interactive, and the name is the column head until then or when the registry has no entry. |
| `groups` | `CompetitorComparisonSectionGroup[]` | `[]` | false | The categories, in order; each is `{ title, rows }` and a row is `{ capability, definition?, azion?, competitor? }` with each level `full`, `partial` or `none` (missing reads as `none`). |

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

- Visible focus: owned by the composed `hint` and `tooltip` triggers.
- Keyboard map: `Tab` reaches each definition's hint glyph; `Enter` / `Space` opens its note and `Esc` closes it (owned by `hint`).
- ARIA: the band is a `<section>` named by its title (`aria-label`) when one is set; the table carries a `caption`, `scope="col"` heads, a `scope="colgroup"` head per category and a `scope="row"` head per capability, so each value is announced with its row and column. The glyphs are `aria-hidden` and every cell carries its level as `sr-only` text; the competitor logo is a `ThirdPartyLogo` named by the platform, inside a head cell that carries the same name.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): text and glyph colours are the tokens above. The glyphs on `--bg-canvas`: `--success-mark` Lc 67.0 / 4.43:1 (light) and Lc 49.6 / 7.69:1 (dark); `--text-muted` Lc 80.8 / 7.06:1 (light) and Lc 60.7 / 9.90:1 (dark). The category heads are the logo orange `--primary`: AA in dark and an owner-accepted exception in light (owner decision EB-2, 2026-12-10).
- Never colour alone: each level has its own glyph and its label as tooltip and `sr-only` text, and the legend above the table pairs each glyph with its label for every reader.
- `motion-reduce:transition-none motion-reduce:transform-none`: the hint and tooltip carry their own reduced-motion fallback; this band adds no motion.
- Touch target ≥40×40 px: the hint glyph is small and extends its touch target to the pointer size, a secondary affordance next to the capability name.

## Right-to-left

- Layout: logical utilities only (`border-s`, `ps-`/`pe-`); the Azion and competitor columns follow the reading direction.
- Icons: the support glyphs and the info glyph are not mirrored; logos are never mirrored.
- Keyboard: `Tab` order follows the DOM.
- User data: the competitor name drawn as a wordmark is wrapped in `dir="auto"` by `ThirdPartyLogo`.

## Internationalization

| Key                                 | English source       | Override prop |
| ----------------------------------- | -------------------- | ------------- |
| `competitorComparisonSection.about` | `About {capability}` | —             |

- The column and level labels (`columnLabel`, `fullLabel`, `partialLabel`, `noneLabel`), the caption and every capability are content the page passes.
- Formatting: none.

## Responsive

- Container queries: none; below `sm` the head row names the two platforms in `text-label-sm` text instead of their logos, which would shrink past legibility; from `sm` the logos show at one optical height: the Azion wordmark at 16 px and the competitor's logo (a symbol beside a smaller word) in a 20 px box, then 24 px and 32 px from `md`, so the two names read at the same size.
- Narrow: the capability column keeps its text, the two platform columns narrow to their glyphs; the hint glyph sits in the text flow, held to the capability's last word, so it follows the last line of a wrapped label instead of drifting to the cell edge.
- Touch: the hint glyph is a secondary affordance next to the capability name; its touch target grows on a coarse pointer.
- Reflow: no horizontal scroll at 320 px; the head row stays pinned under the site header at `top: var(--layout-sticky-top)` (the header height by default; `0` inside a scroller with no header above it, so the head row never covers the first category at rest).

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the band to compare Azion with one competitor, as the Cloudflare migration guide does: six categories, each capability with a definition behind its info button and a support glyph per platform. The header row stays pinned while the page scrolls. A band with no groups renders nothing at all.

File: `examples/competitor-comparison-section/default.vue`

### Registry

Give the competitor by `name` alone when it is in the competitor registry: once the page is interactive the band takes Fastly's light and dark logos from the registry, which loads on demand outside the band's bundle. `anchor="compare"` makes the band the target of a `#compare` link.

File: `examples/competitor-comparison-section/registry.vue`
