---
title: "Stat Tile Group"
description: "Use StatTileGroup for the strip of related metrics at the top of a product overview; one metric on its own is a StatTile."
import: "@aziontech/ui/stat-tile-group"
structure: monolithic
stability: ga
url: https://design.azion.run/components/stat-tile-group
md_url: https://design.azion.run/components/stat-tile-group.md
json_url: https://design.azion.run/components/stat-tile-group.json
---

# Stat Tile Group

> Use StatTileGroup for the strip of related metrics at the top of a product overview; one metric on its own is a StatTile. One card split into cells, one `StatTile` per cell: the KPI strip at the top of an overview (data transferred, requests per second, bandwidth saving, data offload). The group draws the card (surface, border, radius) and the grid; each tile inside it drops its own card and draws its end and bottom edges as the dividers, with its delta aligned to the end of the figure row. The cells sit one per row in a narrow box, two per row from the group's `@md`, and all in one row from its `@3xl`.

- Import: `import StatTileGroup from '@aziontech/ui/stat-tile-group'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [stat-tile-group.json](stat-tile-group.json)

## Usage

```vue
<script setup>
  import StatTile from '@aziontech/ui/stat-tile'
  import StatTileGroup from '@aziontech/ui/stat-tile-group'
</script>

<template>
  <StatTileGroup aria-label="Usage">
    <StatTile
      label="Data transferred"
      :value="842"
      unit="GB"
      :delta="12.4"
    />
    <StatTile
      label="Requests / second"
      :value="1240"
      unit="/s"
      :delta="3.8"
    />
    <StatTile
      label="Bandwidth saving"
      :value="588"
      unit="GB"
      :delta="6.2"
    />
    <StatTile
      label="Data offload"
      :value="70"
      unit="%"
      :delta="-1.5"
    />
  </StatTileGroup>
</template>
```

**Three ways in**. The same data renders from a docs page as a `<StatTileGroup>` tag with `<StatTile />` tags inside (`DocMarkdown`, braced attribute values are JSON), and from the site's page JSON as the `StatTileGroup` scene whose `children` are `StatTile` scenes:

```mdx
<StatTileGroup aria-label="Usage">
  <StatTile label="Data transferred" value={842} unit="GB" delta={12.4} />
</StatTileGroup>
```

```json
{ "component": "StatTileGroup", "props": { "ariaLabel": "Usage" }, "children": [{ "component": "StatTile", "props": { "label": "Data transferred", "value": 842, "unit": "GB" } }] }
```

The JSON is a scene a band draws by name (a `console-showcase-section` with `variant: "diagram"` in its `scene` slot). The function props (`formatValue`) and the events stay Vue. `DocMarkdown` and the scene registry load the component as an async chunk, so neither grows unless a page uses it.

## When to use

- The usage or KPI row of an overview, where the figures read as one band.
- Two to six related figures for the same period.

## When not to use

- Figures that stand alone or carry their own sparkline history at different periods: separate `StatTile`s in a grid.
- Marketing figures on a site band: use `stats`.
- Label/value details of one resource: use `key-value-list`.

## Do

- Put only `StatTile`s in the default slot, in reading order.
- Name the strip with `aria-label` when the page has more than one (`Usage`, `Traffic`).
- Give every tile in a strip the same `variant` and the same period.
- Prefer four cells: they fill one row on a desktop and two rows of two on a tablet.
- Next to a taller card in a row (a dashboard's usage band beside a chart), let the row stretch the group: it fills the height and the cells grow with it. Do not pin a height. Inside a wrapper element, give the group `h-full` (or make the wrapper a flex column) so the stretch reaches it.

## Related

- [stat-tile](stat-tile.md): the cell; the group changes its chrome through an injected context, so the tiles take no extra prop.
- [card](card.md): a plain surface; do not hand-build a strip by putting tiles in a `Card` grid.
- [key-value-list](key-value-list.md): static label/value details.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `ariaLabel` | `string` | `''` | Accessible name of the strip, such as Usage; empty leaves the group unnamed. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | The StatTile cells, in reading order. |

## States

- Load states (ST-BAND, roadmap 1.11): loading, empty, not enough data and a failed load (`error`) are each tile's own; the group keeps every cell's band in line when one cell has no data, so a mixed row never moves. No match: the group has no filter; a page filter that matches nothing reaches each tile as a null `value`.
- Visual states: `default` only; loading and empty are each tile's own (`loading`, a null `value`).
- The group provides an injected context (`StatTileGroupInjectionKey`); a `StatTile` inside it sets `data-grouped`, drops its border, radius and surface, and draws `border-e` + `border-b` as dividers. The inner grid is pulled out by `-me-px -mb-px` and the root clips it (`overflow-hidden`), so the last column's end edge and the last row's bottom edge fall under the card border and every column count gets correct dividers with no `nth-child` rules.
- The root is also `group/stat-tile-group`: when any cell shows a band (`data-band-shown`, a sparkline or a placeholder), every other cell shows its gray placeholder band too (`data-band-row` on the tile's band), so the labels and figures of a mixed row stay on one line. The group counts those cells (no `:has()`, which restyled pages on scroll) during setup, so server HTML matches.
- Not applicable: `disabled`, `readonly`, `invalid`, `open`/`closed`, `error`.

## Accessibility

- Pattern: a `role="group"` container named by `ariaLabel` when set; each cell stays a `StatTile`, a `role="group"` named by its label, so the reading order is the slot order.
- Keyboard map: none of its own; focusable content inside the tiles (an info `Tooltip` in `aside`) keeps its own.
- Dividers are borders, not content; they carry no meaning.

## Right-to-left

- Icons: none.

## Responsive

- Container queries: the root is the `@container/stat-tile-group`; one cell per row below its `@md`, two per row from `@md` (an odd last cell spans both columns, so no empty framed cell sits beside it), every cell in one row (`grid-flow-col auto-cols-fr`) from `@3xl`.
- Height: the root is a flex column and the cell grid is `flex-1`, so when a grid or flex row stretches the group to a taller neighbour, the cell rows share the extra height instead of leaving an empty band under them.
- Touch: no targets of its own.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; the cells stack.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| _none_ | — | — |

- No built-in strings: the name comes from `ariaLabel`; the tiles carry their own.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

An overview's usage strip: four StatTiles in one card, split by dividers, each delta aligned to the end of its cell. One cell per row in a narrow box, two from the group's medium size, all four in a row on a wide one.

File: `examples/stat-tile-group/default.vue`

### States

#### Missing data

A row where some cells have no history. A cell with no trend draws the same gray placeholder curve as soon as a sibling draws a sparkline, so every label and figure stays on one line: Not enough data when the value is there, No data when it is missing, Could not load when the request failed.

File: `examples/stat-tile-group/missing-data.vue`

### Layout

#### Beside card

A dashboard row: the usage strip beside a taller card. The row stretches the group to the card's height and the cells share it, so no empty band sits under the tiles.

File: `examples/stat-tile-group/beside-card.vue`

### Compositions

#### Markdown

For a docs page: the same data written as a `<StatTileGroup>` tag with `<StatTile label value unit delta />` tags inside, which `DocMarkdown` turns into a real `StatTileGroup` of `StatTile`s. The attribute values are JSON, so a docs author copies them from the props or a page entry.

File: `examples/stat-tile-group/markdown.vue`

#### Page JSON

For the marketing site: the same data in the page JSON. `StatTileGroup` is a scene and its tiles are the scene's `children` (each a `StatTile` scene with its own `props`). A band places it by name in its `scene` slot (here `console-showcase-section` with `variant: "diagram"`) and `SitePage` renders the entry with no code.

File: `examples/stat-tile-group/page-entry.vue`
