---
title: "Card Grid"
description: "The responsive cell grid of the page language, in three registers: spaced cards separated by real gutters, a hairline box grid whose internal rules are the gaps themselves, and a framed grid whose cells are real `regi…"
import: "@aziontech/ui/card-grid"
structure: composition
stability: ga
url: https://design.azion.run/components/card-grid
md_url: https://design.azion.run/components/card-grid.md
json_url: https://design.azion.run/components/card-grid.json
---

# Card Grid

> The responsive cell grid of the page language, in three registers: spaced cards separated by real gutters, a hairline box grid whose internal rules are the gaps themselves, and a framed grid whose cells are real `registration-frame` elements. The `frame` register is the one that composes: each `CardGrid.Cell` draws its own rules and corner marks and carries its own fill, so the grid needs no background trick and nests flush inside a column that already owns the outer edges.

- Import (dot notation): `import CardGrid from '@aziontech/ui/card-grid'`
- Root only (tree-shakeable): `import CardGridRoot from '@aziontech/ui/card-grid-root'`
- Classes on the tag: any class is accepted (style seam: this component is built to be personalized).
- API as JSON: [card-grid.json](card-grid.json)

## Usage

```vue
<script setup>
  import CardGrid from '@aziontech/ui/card-grid'
  import FeatureItem from '@aziontech/ui/feature-item'
</script>

<template>
  <CardGrid
    variant="frame"
    :columns="3"
  >
    <CardGrid.Cell variant="canvas">
      <FeatureItem
        icon="az az-edge-nodes"
        title="Consistent global speed"
        description="Serve content across hundreds of locations."
      />
    </CardGrid.Cell>
    <CardGrid.Cell variant="canvas">
      <FeatureItem
        icon="az az-load-balancer"
        title="Safer high-traffic launches"
        description="Scale from routine traffic to campaign spikes."
      />
    </CardGrid.Cell>
    <CardGrid.Cell
      variant="none"
      :padded="false"
    >
      <a href="/platform">A cell that paints itself</a>
    </CardGrid.Cell>
  </CardGrid>
</template>
```

Tree-shaking alternative: the standalone root and cell from their own entries (no `Object.assign` compound pulled in):

```vue
<script setup>
  import CardGrid from '@aziontech/ui/card-grid-root'
  import CardGridCell from '@aziontech/ui/card-grid-cell'
</script>
```

## When to use

- For a row or block of equal cells that should fan out from one column on a phone to several on a wide screen.
- With `variant` set to `frame` whenever the cells are real content (a `feature-item`, a claim, a figure) and should carry the page's frame language, corner marks included.
- For the hairline cell grid a `module` body holds, with `variant` set to `divider`.
- For a row of self-contained cards with gutters between them, with the default `gap`.

## When not to use

- For a mosaic whose cells claim different numbers of columns and rows: use `bento-grid`, which is this grid with spans.
- For a single framed box: use `registration-frame`.
- For one card with a header, content and footer: use `card`.
- For the band that wraps the grid: use `module`.
- For tabular data a reader scans row by row: use `table`.

## Do

- **Do** hand the grid however many cells the content has. The default `balanced` layout takes the fewest rows `columns` allows and the narrowest track count that keeps them, so a count that splits evenly fills every row; a short last row keeps the track width and starts at the start edge, its trailing tracks left empty, as azion.com lays out its grids (compliance badges, the use-case grid). Under `columns: 3` that is 1 > one full-width cell, 2 > halves, 3 > thirds, 4 > 2 × 2, 5 > 3 + 2, 6 > 3 + 3, 7 > 3 + 3 + 1; under `columns: 4`, 4 > four across, 5 > 3 + 2, 6 > 3 + 3, 7 > 4 + 3; under `columns: 5`, 5 > five across. Below `lg` the same rule runs against two columns (`sm`) and against `mobileColumns` (phone), so 4 cells are 2 × 2 on a tablet and four across from `lg`.
- **Don't** pick `columns` from the item count or pad the list with placeholder cells. `columns` is the most a row may hold, not how many it must; the track count already drops to the even split (2 > halves, 4 > 2 × 2), and a short last row is never stretched across the empty tracks: a stretched last cell reads as a different, wider card.
- **Don't** reach for `layout="fixed"` to fix a count: keep it for tiles whose width must not change from row to row, square logo tiles, a cell that spans rows (`customer-use-cases-section`) or columns (`subject-grid-section`'s closing cell), a floor that keeps its track count whatever it holds (`network-section` benefits), a wall that overrides the track count. Anything else that wants unequal cells belongs in `bento-grid`.
- Prefer `frame` over `divider` for new work. The hairline register depends on every child filling its own background; the framed register draws real rules, so a cell that forgets its fill still reads correctly, and the corner marks come with it.
- Give every child of a `divider` grid its own background fill, or the gap trick has nothing to show through and the whole band goes the colour of the rule.
- Leave the perimeter to the container: the `divider` register draws no outer border, and a `frame` grid set to `flush` withholds its own top and left rules so a surrounding `registration-frame` keeps one hairline per edge.
- Let the grid draw the rules. Do not add borders inside a `frame` cell, or the shared edges double.
- Give a cell `variant="none"` and `:padded="false"` when its own content paints the cell: a media layer, a brand fill, or a link that must be the whole tile.
- Reach for `mobileColumns` of `2` only for short, glyph-led cells; a cell carrying a description reads better one-up on a phone.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `kind` is now `variant`.
- On `CardGrid.Cell`: `kind` is now `variant`.

## Related

- [bento-grid](bento-grid.md): the same framed grid with unequal cells; reach for it when one claim deserves more room than the rest.
- [feature-item](feature-item.md): the glyph, headline and sentence a `frame` cell usually holds.
- [module](module.md): the band whose body holds this grid.
- [container](container.md): the column whose vertical rules the `divider` and flush `frame` grids deliberately do not repeat.
- [registration-frame](registration-frame.md): the frame each `frame` cell is drawn with, and the framed box a `gap` cell may be built from.
- [card](card.md): a padded card surface, the usual child of a `gap` grid.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `'gap' \| 'divider' \| 'frame'` | `'gap'` | Register of the grid: gutters between self-contained cards, hairline rules drawn by the gaps, or framed cells that draw their own rules and marks. |
| `columns` | `2 \| 3 \| 4 \| 5` | `3` | How many columns the grid fans out to at the large breakpoint. |
| `mobileColumns` | `1 \| 2` | `1` | How many columns the grid holds below the small breakpoint. |
| `dividerColor` | `'default' \| 'muted'` | `'default'` | Weight of the hairline rules in the `divider` register. |
| `flush` | `boolean` | `false` | In the `frame` register, the surrounding frame already draws the grid's outer rules: the grid drops its own top and left ones and lays its right and bottom ones onto the frame's, so a framed column keeps one hairline per edge. |
| `layout` | `'balanced' \| 'fixed'` | `'balanced'` | How the cells fill the rows: `balanced` picks the narrowest track count that keeps the fewest rows `columns` allows, so a count that splits evenly fills every row (2 > halves, 4 > 2 × 2), and a short last row keeps the track width with its trailing tracks left empty, as azion.com does (5 > 3 + 2, 7 > 3 + 3 + 1); `fixed` keeps a strict `columns`-wide grid whatever the count. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The cells, in reading order. In the `frame` register they are `CardGrid.Cell` elements; in the `divider` register each cell fills its own background. |

Cell props: `variant` (`'surface' | 'canvas' | 'none'`, default `'surface'`), the cell's fill, where `none` leaves the surface to the composed content; `padded` (`boolean`, default `true`): off for a cell whose content reaches its edges.

The cell's `registration-frame` is set `flush` on its top and left edges, so it draws only its right and bottom rules; the grid root draws the matching top and left ones. That is what gives the block one hairline per edge instead of two at every junction.

The compound `index.ts` annotates the `Object.assign` result with an explicit `typeof CardGrid & { Cell: typeof CardGridCell }` type. Without it, declaration emit expands the root's private `Props` interface and `vue-tsc` fails with TS4082 ("default export of the module has or is using private name"). Do not simplify it back to a bare `Object.assign`.

### CardGrid.Cell

Import: `import CardGridCell from '@aziontech/ui/card-grid-cell'`

one cell of the `frame` register; wraps `registration-frame` so the cell owns its own rules and corner marks, and takes the fill it carries (`variant`) and whether it pads its content (`padded`). It claims exactly one column: a cell that claims more belongs in `bento-grid`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `'surface' \| 'canvas' \| 'none'` | `'surface'` | The cell's fill; `none` leaves the surface to the content composed inside it. |
| `padded` | `boolean` | `true` | Pads the cell's content away from its rules; off for content that reaches the cell's edges. |

## States

- Visual states: `default`
- `data-variant` carries the register
- `data-columns` carries the large-breakpoint column count
- `data-mobile-columns` carries the small-breakpoint column count
- `data-divider-color` carries the hairline weight
- `data-flush` mirrors `flush`, and is what withholds the `frame` grid's own outer rules
- `data-layout` mirrors `layout`; `data-count` carries how many cells render (comments and empty text are not cells)
- `data-filled` mirrors whether any cell renders, so an empty `frame` grid draws no stray rules
- `data-variant` and `data-padded` on each cell's content box mirror its fill and its padding
- Empty: a `frame` grid with no cells renders no rules, so an unfilled grid leaves no empty frame on the page

## Accessibility

- Keyboard map: none: the grid is not focusable; `Tab` order follows the cells in DOM order, which is reading order at every breakpoint.
- ARIA: the root adds no role, so a list composed into it keeps its own semantics and the cells reach the accessibility tree unchanged; a cell adds no role either, so headings composed inside it keep the document outline the page intends.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

Use for a row of features on a framed marketing band: three cells in the `frame` register, where each CardGrid.Cell is a real frame box that draws its own rules and corner marks, and neighbours share one hairline.

File: `examples/card-grid/default.vue`

#### Gap

Use to lay out self-contained cards that draw their own frame: `variant="gap"`, the default, leaves gutters between them and draws no rules.

File: `examples/card-grid/gap.vue`

#### Divider

Use for plain cells separated by hairlines: in `divider` the seams are the grid's own 1px gaps, so every cell must fill its own background.

File: `examples/card-grid/divider.vue`

#### Divider color

Use when the rules of a `divider` grid should sit one step back: `divider-color="muted"` draws the muted hairline weight.

File: `examples/card-grid/divider-color.vue`

### Content

#### Frame

Use to mix fills and a call to action in the framed register, with everything its cell carries: the two fills, and an unpadded `variant="none"` cell whose sign-up `Button` (a link, `href`) fills it, with its own hover and focus ring. Each cell draws only its right and bottom rules; the grid draws the matching top and left ones, so every edge is one hairline.

File: `examples/card-grid/frame.vue`

### Layout

#### Columns

Two column counts in one view, 2 and 4, since a count only reads against another. Pick the count that fits the number of cells and the width of the band.

File: `examples/card-grid/columns.vue`

#### Balanced

Use when the cell count may not divide by the columns: two, four, five and seven cells under `columns: 3`. A count that splits evenly fills every row: two split in halves, four make a 2 × 2. A short last row keeps the column width and leaves its trailing tracks empty, as azion.com does: five make 3 + 2, seven make 3 + 3 + 1. Pass `layout="fixed"` only for tiles whose width must not change from row to row.

File: `examples/card-grid/balanced.vue`
