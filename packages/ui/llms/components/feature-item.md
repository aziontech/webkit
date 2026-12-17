# Feature Item

> One claim stated in three parts: a glyph, a short headline it shares a line with, and a sentence under them that explains it. It is the repeated unit of a marketing claim grid: the content of a cell, not the cell itself, so it carries no surface, no padding and no rules of its own and reads the same dropped into a `card-grid` cell, a `bento-grid` cell, or a column the page lays out by hand. Given an `href` the whole claim becomes the link, and its headline closes on a trailing arrow, so a band of claims needs no separate row of "learn more" controls.

- Import: `import FeatureItem from '@aziontech/ui/feature-item'`
- Category: marketing · Surface: site · Structure: monolithic
- API as JSON: [feature-item.json](feature-item.json)

## When to use

- Use FeatureItem for one icon + headline + sentence claim inside a grid cell.
- For each cell of a "what you get" band: a row of equal claims under a section's headline.
- Inside `CardGrid.Cell` or `BentoGrid.Cell`, where the grid owns the frame and the fill and the topic owns only the copy.
- Whenever a claim is glyph-led and one sentence long, repeated three to six times across a band.

## Do

- Let the cell own the surface. A topic paints no background and adds no padding, so put it inside `CardGrid.Cell` / `BentoGrid.Cell` (or a padded cell the page owns) rather than giving the topic a fill.
- Keep `headingLevel` in step with the page outline: `2` when the band has no headline of its own and these are the first sub-headings under the `h1`, `3` when a `module-header` has already opened the section. The level is the outline; the size is fixed at `heading-xs`.
- Keep the description to one sentence. The glyph carries the recognition, the headline carries the claim, and a second sentence turns a scannable grid into a wall of prose.
- Drop `icon` for a band whose claims are not glyph-led rather than reaching for a decorative glyph that says nothing.
- Give the claim an `href` rather than composing a button under it. A grid of six claims that each close on their own "Learn more" reads as six calls to action instead of six claims, and the button is a second target for the destination the claim already points at.
- A linked claim is its own positioned box: its hover and click target is the claim, grown by `var(--spacing-xs)` above and below, so it never spreads over whatever positioned ancestor holds it and never pushes past the column it sits in. For a whole cell that links, use `BentoGrid.Cell`'s own `link`.

## Don’t

- For a tile with its own border and surface: keep the topic and put it in a `CardGrid.Cell`, which draws the frame and the fill.
- For a claim that carries an eyebrow, a media region or a button: use `media-split`.
- For the headline that opens the whole section: use `module-header`.
- For a whole band of claims or links placed from page JSON: use `capability-grid-section`, which lays topics out for you.
- For a measured figure with a unit: use `stats`.
- For a console list row with media and actions: use `item`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [card-grid](card-grid.md): the equal-cell grid a topic is usually repeated in; its `frame` register gives each topic a real `registration-frame` cell.
- [bento-grid](bento-grid.md): the unequal-cell mosaic, when one claim deserves more room than the rest.
- [module-header](module-header.md): the headline that opens the band a row of topics sits in.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `title` | `string` | `—` | true | The claim, rendered as the topic's heading. |
| `description` | `string` | `''` | false | One sentence explaining the claim; overridden by the default slot. |
| `icon` | `string` | `''` | false | Icon class for the glyph that leads the headline. |
| `href` | `string` | `''` | false | When set, the whole claim renders as an anchor link to this URL and its headline closes on a trailing arrow. |
| `headingLevel` | `FeatureItemHeadingLevel` | `2` | false | Level of the heading element. Keep `2` when the band has no headline of its own; drop it to `3` when a `module-header` has already opened the section, so the document outline stays in order. |

## Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Description body; replaces the `description` prop when provided. |

## Assets

- Icons: every valid name is in [icons.md](../foundations/icons.md) (MCP `list_assets({ kind: "icons" })`). An unknown class renders nothing.

## States

- Visual states: `default`, and `hover` / `focus-visible` when `href` is set
- `data-icon` mirrors whether a glyph is rendered, so a band can style the glyph-less case
- `data-described` mirrors whether a description is rendered, from either the prop or the slot
- `data-linked` present when the claim carries an `href`
- The root element switches between `<a>` and `<div>` on the `href` data prop, never on an `as` string, so the whole claim is the target, not a control composed under it
- A linked root is `relative` and lays an `::after` a `var(--spacing-xs)` beyond its top and bottom edges, so the target is the claim and a little air around it; the inline edges stay on the claim, so a claim that fills a phone-width column causes no horizontal scroll
- The heading element follows `headingLevel`; its size does not change with it

## Accessibility

- Visible focus: the linked root draws a 2px `focus-visible` outline in `var(--ring-color)`, offset by `var(--spacing-xs)`, so the ring outlines the claim with air on every side; an outline adds no scrollable width. Without an `href` the topic holds no interactive control of its own.
- Keyboard map: `Tab` reaches the linked claim and `Enter` follows it, the anchor's own behaviour, no handler of our own. Unlinked, the topic is static content and `Tab` passes through whatever the description slot contains.
- ARIA: both glyphs are decorative and carry `aria-hidden="true"` (the leading icon and the trailing arrow) so the link's accessible name is the headline and the sentence, the copy a reader sees. `headingLevel` is what keeps the document outline in order (axe `heading-order`); the heading stays a heading inside the anchor. A link given `target="_blank"` ends on a visually hidden `common.newTab` text from the locale catalog ("(opens in a new tab)"), so its name says it opens a new tab, and gets `rel="noopener noreferrer"` unless a `rel` is passed.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): `var(--text-default)` for the heading, `var(--text-muted)` for the description, `var(--primary)` for the glyph and for the hovered linked headline (an owner-accepted exception in light (owner decision EB-2, 2026-12-10)), all against the fill the surrounding cell provides.
- `motion-reduce:transition-none` on both transitions a linked claim carries.
- Touch target ≥40×40 px: the whole claim is the target, so it is the cell's own height; a topic is never smaller than its heading plus its sentence.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: a same-site link closes on `az-arrow-right`, which the stylesheet mirrors under `rtl`; only a link given `target="_blank"` closes on the external `az-arrow-up-right`, which does not mirror. Either arrow's hover nudge moves toward the end edge (`rtl:` flips the `translate-x`).
- Keyboard: no horizontal arrow-key logic.
- User data: none.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use it for one claim in a band of claims: a glyph, a headline and one sentence, the unit a claim grid repeats.

File: `examples/feature-item/default.vue`

### Icons

#### Without icon

Leave out `icon` for a band whose claims are not glyph-led, rather than reaching for a glyph that says nothing. Without it the headline leads.

File: `examples/feature-item/without-icon.vue`

### Behavior

#### Linked

Set `href` when the claim has a page of its own: the whole claim is the link and its headline closes on an arrow, so a band of claims carries no row of "learn more" buttons under it. The link covers the nearest positioned ancestor, so the cell it sits in is the hover and click target.

File: `examples/feature-item/linked.vue`

### Compositions

#### In grid

Use it for a row of claims in a `CardGrid`, the division of labour the component exists for: the grid rules the cells with its own hairline gaps, each cell paints the fill and the padding, and the topic carries only the copy and its link.

File: `examples/feature-item/in-grid.vue`
