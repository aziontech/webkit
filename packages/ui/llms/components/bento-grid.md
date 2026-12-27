---
title: "Bento Grid"
description: "A mosaic of unequal cells on one set of shared rules: each cell claims a number of columns and rows, and the rules between them are drawn once so the whole block reads as a single framed surface."
import: "@aziontech/ui/bento-grid"
structure: composition
stability: ga
url: https://design.azion.run/components/bento-grid
md_url: https://design.azion.run/components/bento-grid.md
json_url: https://design.azion.run/components/bento-grid.json
---

# Bento Grid

> A mosaic of unequal cells on one set of shared rules: each cell claims a number of columns and rows, and the rules between them are drawn once so the whole block reads as a single framed surface. It is the layout a marketing page uses when several claims deserve different amounts of room: the alternative to a row of identical tiles.

- Import (dot notation): `import BentoGrid from '@aziontech/ui/bento-grid'`
- Root only (tree-shakeable): `import BentoGridRoot from '@aziontech/ui/bento-grid-root'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, Generative UI
- API as JSON: [bento-grid.json](bento-grid.json)

## Usage

```vue
<script setup>
  import BentoGrid from '@aziontech/ui/bento-grid'
</script>

<template>
  <BentoGrid
    columns="4"
    mobile-columns="2"
  >
    <BentoGrid.Cell
      span="2"
      rows="2"
    >
      <h3>Everything runs at the edge</h3>
    </BentoGrid.Cell>
    <BentoGrid.Cell variant="canvas">
      <h3>Deploy in seconds</h3>
    </BentoGrid.Cell>
    <BentoGrid.Cell rows="2">
      <h3>Scale without capacity planning</h3>
    </BentoGrid.Cell>
    <BentoGrid.Cell href="/platform">
      <h3>The whole tile is the link</h3>
    </BentoGrid.Cell>
  </BentoGrid>
</template>
```

## When to use

- When a set of claims is genuinely unequal and one or two deserve more room than the rest.
- As the framed body of a product or platform section, under a `module-header`.
- For a logo wall, a client-story band, or any set where a few members carry a headline and the rest carry only a mark.
- Whenever the cells hold composed content (copy, media, a control) rather than one repeated shape.

## When not to use

- When every claim carries the same weight: use `card-grid`.
- For a row of measured figures: use `stats`, which already draws this grid for numbers.
- For a single copy-and-media pairing: use `media-split`.
- For a list of questions: use `faq`.

## Do

- Size the mosaic so the cells fill the rectangle: count the tracks (`columns` × rows) and check the spans add up, or the grid ends on a gap of bare canvas.
- Keep cells in reading order: the grid auto-places in DOM order, so that order is what a screen reader and a keyboard follow, and it is what puts a cell in the track you meant.
- Compose real elements inside a cell rather than passing a config array; the cell is a slot, and that is the point of it.
- Let the grid draw the rules. Do not add borders inside a cell, or the shared edges double.
- Give a cell `variant="none"` + `padded="false"` when its own content paints the cell: a media layer or a brand fill.
- Set `href` on a cell when the whole tile is one link, instead of composing a hand-made anchor inside it; the cell then owns the link's focus ring.
- Inside a framed page column, set `flush` so the column's rules stay one hairline each.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- On `BentoGrid.Cell`: `kind` is now `variant`.

## Related

- [card-grid](card-grid.md): the equal-cell grid with no spans, in the gap or divider register.
- [stats](stats.md): the same collapsed-rule grid, specialised for figures.
- [media-split](media-split.md): the two-column band when there is one claim, not several.
- [registration-frame](registration-frame.md): the frame each cell is drawn with.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ariaLabel` | `string` | `''` | Accessible name for the grid, when the surrounding section does not already name it. |
| `columns` | `2 \| 3 \| 4` | `2` | How many columns the mosaic lays out from the medium breakpoint up. |
| `mobileColumns` | `1 \| 2` | `1` | How many columns the mosaic holds below the medium breakpoint, where every cell claims one of them. |
| `flush` | `boolean` | `false` | The surrounding frame already draws the grid's outer rules: the grid drops its own top and left ones and lays its right and bottom ones onto the frame's, so a framed column keeps one hairline per edge. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The grid's cells, composed as `BentoGrid.Cell` elements in reading order. |

Cell props: `span` (`'1' | '2' | '3' | '4' | 'full'`, default `'1'`), columns claimed from the medium breakpoint up; `rows` (`'1' | '2'`, default `'1'`): rows claimed from the medium breakpoint up; `variant` (`'surface' | 'canvas' | 'none'`, default `'surface'`): the cell's fill, where `none` leaves the surface to the composed content; `padded` (`boolean`, default `true`): off for a cell whose content reaches its edges; `href` (`string`, default `''`): when set (a safe URL), the whole tile is one link: the cell's content box renders as an anchor (`data-link`, `${testId}__link`) with the text in `--text-default`, no underline, and an inset `--ring-color` focus ring; empty or unsafe keeps the plain box.

The compound `index.ts` annotates the `Object.assign` result with an explicit `typeof BentoGrid & { Cell: typeof BentoGridCell }` type. Without it, declaration emit expands the root's private `Props` interface and `vue-tsc` fails with TS4082 ("default export of the module has or is using private name"). Do not simplify it back to a bare `Object.assign`.

### BentoGrid.Cell

Import: `import BentoGridCell from '@aziontech/ui/bento-grid-cell'`

one cell of the mosaic; owns its own frame, and takes the tracks it claims (`span`, `rows`), the fill it carries (`variant`) and whether it pads its content (`padded`).

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `span` | `'1' \| '2' \| '3' \| '4' \| 'full'` | `'1'` | How many columns the cell claims from the medium breakpoint up; below it every cell claims one, and only `full` takes the whole row. |
| `rows` | `'1' \| '2'` | `'1'` | How many rows the cell claims from the medium breakpoint up. |
| `variant` | `'surface' \| 'canvas' \| 'none'` | `'surface'` | The cell's fill; `none` leaves the surface to the content composed inside it. |
| `padded` | `boolean` | `true` | Pads the cell's content away from its rules; off for content that reaches the cell's edges. |
| `href` | `string` | `''` | When set, the whole tile is one link to this URL: the cell's surface renders as an anchor. |

## States

- `data-columns` and `data-mobile-columns` on the grid mirror the track counts it lays out at each breakpoint
- `data-flush` on the grid mirrors `flush`, and is what withholds its own outer rules
- `data-span` and `data-rows` on each cell mirror its props and drive the tracks it claims from `md` up
- `data-variant` and `data-padded` on the cell's content box mirror its fill and its padding
- `data-link` on the cell's content box when `href` makes it an anchor; `focus-visible` draws the inset ring
- Below `md` every cell claims one of the mobile columns (only `span="full"` still takes the whole row) and no cell claims a second row
- Empty: a grid with no cells renders no rules, so an unfilled grid leaves no empty frame on the page

## Accessibility

- Keyboard map: none of its own, `Tab` follows DOM order through whatever the cells contain. The grid is not a composite widget, so it declares no arrow-key model.
- ARIA: the grid is a plain container named by `ariaLabel` when set; cells add no role, so headings composed inside them keep the document outline the page intends.
- A linked cell's name is its text, so put the claim first.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use for a set of equal claims on a marketing band: four cells at the default single-column span in the default two-column grid, so the mosaic reads as a two-by-two block. The grid draws the rules between cells once; nothing inside a cell carries a border of its own. Below the medium breakpoint every cell goes full width and the grid becomes a single column in DOM order.

File: `examples/bento-grid/default.vue`

### Layout

#### Spans

Use when one claim leads the others, the shape the component exists for: a `full` cell leading two pairs of single-column ones. `span` is the only thing that changes between the cells; the frame, the padding and the shared rules stay the same, so an unequal set of claims still reads as one surface.

File: `examples/bento-grid/spans.vue`

### Compositions

#### Mosaic

Use for a feature block that mixes a lead claim, short ones and a link tile: the four-column mosaic, where the cells claim both axes. One cell takes two columns and two rows, another takes two rows in one column, and the rest take a single track each. The spans add up to the rectangle, which is what keeps the block from ending on bare canvas. `variant` picks each cell's fill: `none` on the link cell, whose content paints the tile and pads itself, and `href` makes that whole cell one link.

File: `examples/bento-grid/mosaic.vue`
