---
title: "Client Mosaic Section"
description: "The client mosaic: a framed bento grid of customer cells where a story cell carries a photograph, the client's mark, one line of its result and a \"read the case study\" link, and a mark cell carries only the client's linked logo on a chosen fill."
import: "@aziontech/ui/client-mosaic-section"
structure: monolithic
stability: ga
url: https://design.azion.run/components/client-mosaic-section
md_url: https://design.azion.run/components/client-mosaic-section.md
json_url: https://design.azion.run/components/client-mosaic-section.json
---

# Client Mosaic Section

> The client mosaic: a framed bento grid of customer cells where a story cell carries a photograph, the client's mark, one line of its result and a "read the case study" link, and a mark cell carries only the client's linked logo on a chosen fill. With `stories` and `logos` the layout is derived from the data: the first story spans two columns and two rows, every other story one column and two rows, every mark one cell. With `cells` the page places story and mark cells in one ordered list, each with its own column and row span, so stories and marks interleave as on the home page. It is a page section: the site places it from a `{ _id: 'client-mosaic-section', props }` entry and binds `props` straight onto it, and it composes `module`, `registration-frame`, `bento-grid`, `logo` and `link`.

- Import: `import ClientMosaicSection from '@aziontech/ui/client-mosaic-section'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, site pages (page JSON)
- API as JSON: [client-mosaic-section.json](client-mosaic-section.json)

## Usage

```vue
<script setup>
  import ClientMosaicSection from '@aziontech/ui/client-mosaic-section'
</script>

<template>
  <ClientMosaicSection
    aria-label="Client stories"
    link-label="Read the case study"
    :stories="[
      {
        logo: '/logos/netshoes.svg',
        logoAlt: 'Netshoes',
        photo: '/photos/netshoes.jpg',
        text: 'Netshoes automatically blocks more than 4 million threats in six months',
        href: '/success-case/netshoes'
      }
    ]"
    :logos="[
      {
        logo: '/logos/dafiti.svg',
        logoAlt: 'Dafiti',
        href: '/success-case/dafiti',
        fill: 'white',
        logoTreatment: 'knockout'
      },
      { logo: '/logos/agibank.svg', logoAlt: 'Agibank', href: '/success-case/agibank' }
    ]"
  />
</template>
```

## When to use

- On the home page, to show the best customer stories and a wall of marks in one band.

## When not to use

- For three equal story columns: use `client-story-columns-section`.
- For a plain wall with one quote: use `logo-wall-section`.

## Do

- Two stories and six marks fill the four-column grid exactly.
- Use `cells` when the order matters (a story between marks, a tall story at the end of a row): give each cell its `span` and `rows` (`'1'` or `'2'`) and make the spans add up to full rows of four.
- Pick `fill` and `logoTreatment` together: a `knockout` mark reads on `white` or `primary`, a `monochrome` one on `canvas` or `surface`. Left unset, a mark on `white` or `primary` takes `knockout` and every other mark `monochrome`.
- Set `stacked` on a story or a cell whose mark is a stacked lockup (squarer than a wordmark) so it draws one step taller.
- A story without a `photo` sits on its fill; keep photos for the stories that have one.

## Related

- [bento-grid](bento-grid.md): the grid the cells are laid in.
- [client-story-columns-section](client-story-columns-section.md): the three-column sibling with brand-coloured faces.
- [third-party-logo](third-party-logo.md): draws every client mark in the ink its fill needs.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ariaLabel` | `string` | `''` | Accessible name of the grid. |
| `linkLabel` | `string` | `''` | Label of the link under every story. |
| `anchor` | `string` | `''` | In-page id set on the band so a hash link can target it. |
| `stories` | `ClientMosaicSectionStory[]` | `[]` | The story cells, in order; each is `{ logo, logoAlt, photo?, text, href, fill?, logoTreatment?, stacked? }`. The first spans two columns and two rows, the rest one column and two rows. |
| `logos` | `ClientMosaicSectionLogo[]` | `[]` | The mark cells, in order; each is `{ logo, logoAlt, href, fill?, logoTreatment? }` where `fill` is `'canvas'`, `'surface'`, `'white'` or `'primary'` and `logoTreatment` is `'color'`, `'monochrome'` or `'knockout'` (the shared `ThirdPartyLogoTreatment`). |
| `cells` | `ClientMosaicSectionCell[]` | `[]` | The cells in placement order, story and mark cells interleaved; each is `{ logo, logoAlt, href, text?, photo?, span?, rows?, fill?, logoTreatment?, stacked? }` where a cell with `text` is a story cell, `span` and `rows` are `'1'` (default) or `'2'`, and `fill` defaults to `canvas`. When set it replaces `stories` and `logos`. |

## States

- `data-cell` (`story` or `logo`), `data-span` and `data-rows` on every grid cell; `data-fill` on every cell face drives its fill; every mark is a `ThirdPartyLogo` with `data-treatment` and `data-variant` for its ink and `data-stacked` for a stacked lockup; `data-lead` sets the larger text of the first story (from `stories`) or of a story spanning two columns (from `cells`)
- Empty: when `cells`, `stories` and `logos` are all empty the band renders nothing
- Not applicable: `loading`, `error`, `disabled`, `readonly`, `invalid`, `open`/`closed`

## Accessibility

- Keyboard map: `Tab` moves between mark links and story links; `Enter` follows.
- ARIA: the band is a `<section>` named by `ariaLabel`; the photo of a story is decorative (`alt=""`, `aria-hidden`); every mark is a `ThirdPartyLogo` (`role="img"`) named by `logoAlt`; the story text is a paragraph and its link is named `<linkLabel>, <logoAlt>` ("Read story, Netshoes"), so the story links on one page do not share one name. A story cell is not itself a link: only its `link` is interactive, so the cell takes no hover fill or focus ring.

## Right-to-left

- Layout: the grid follows the reading direction (`bento-grid`); the story cell uses logical alignment (`items-start`, `self-start`).
- Icons: the story link draws no glyph (a link's only trailing icon is the external mark); logos are never mirrored.
- Keyboard: `Tab` order follows the placement order.

## Responsive

- Container queries: none of its own; `bento-grid` sets four columns, two below `md`.
- Narrow: a two-column span fills the phone row; cells keep a minimum height of `clamp(180px, 18vw, 240px)`.
- On a phone a mark cell left alone in its row (an odd run of marks before a story, or the last mark) carries `data-lone` and fills the row, so the two-column frame never shows a blank half cell.
- Below `lg` a story cell spans two columns (the full row on a phone, half the four-column grid on a tablet), so its claim and its link never squeeze into one narrow column.
- On a tablet (`md` to `lg`) the band works out where the four-column grid places each cell; when the last row is short, its mark cells widen (carrying `data-tablet-span`) until the row ends flush, and a mark that sits before a slot a wrapped two-column story left empty widens into it, so the frame never runs on over empty slots.
- Touch: every mark cell is a full-cell link; story links are `link` targets.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use the band to show customers as the home page does: two customer stories in the framed grid, the first one spanning two columns and two rows, followed by six client marks on mixed fills. A band with no stories and no logos renders nothing at all.

File: `examples/client-mosaic-section/default.vue`

### Ordered cells

Use `cells` when stories and marks must interleave in one ordered list, each with its own `span` and `rows`, as the home page does: Netshoes leads two by two, three marks follow, GPA runs two rows tall with its stacked lockup one step taller, and the mark on the `primary` fill takes the knockout ink. `anchor` makes the band a `#clients` target.

File: `examples/client-mosaic-section/ordered-cells.vue`
