---
name: stat-tile-group
category: chart
structure: monolithic
status: implemented
spec_version: 10
template: 2
checksum: 80724d747f60f5d85bd2e8eb29c44806b309820bdee81505909c68f32da547e5
created: 2026-11-12
last_updated: 2026-12-28
---

# StatTileGroup — Component Spec

## Purpose

Use StatTileGroup for the strip of related metrics at the top of a product overview; one metric on its own is a StatTile.

One card split into cells, one `StatTile` per cell: the KPI strip at the top of an overview (data transferred, requests per second, bandwidth saving, data offload). The group draws the card (surface, border, radius) and the grid; each tile inside it drops its own card and draws its end and bottom edges as the dividers, with its delta aligned to the end of the figure row. The cells sit one per row in a narrow box, two per row from the group's `@md`, and all in one row from its `@3xl`.

## When to use

- The usage or KPI row of an overview, where the figures read as one band.
- Two to six related figures for the same period.

## When NOT to use

- Figures that stand alone or carry their own sparkline history at different periods: separate `StatTile`s in a grid.
- Marketing figures on a site band: use `stats`.
- Label/value details of one resource: use `key-value-list`.

## Related

- `stat-tile`: the cell; the group changes its chrome through an injected context, so the tiles take no extra prop.
- `card`: a plain surface; do not hand-build a strip by putting tiles in a `Card` grid.
- `key-value-list`: static label/value details.

## Best practices

- Put only `StatTile`s in the default slot, in reading order.
- Name the strip with `aria-label` when the page has more than one (`Usage`, `Traffic`).
- Give every tile in a strip the same `variant` and the same period.
- Prefer four cells: they fill one row on a desktop and two rows of two on a tablet.
- Next to a taller card in a row (a dashboard's usage band beside a chart), let the row stretch the group: it fills the height and the cells grow with it. Do not pin a height. Inside a wrapper element, give the group `h-full` (or make the wrapper a flex column) so the stretch reaches it.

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

**Docs tag and page JSON** (rule `azion-ui-content-channels`). The same data renders from a docs page as a `<StatTileGroup>` tag with `<StatTile />` tags inside (`DocMarkdown`, braced attribute values are JSON), and from the site's page JSON as the `StatTileGroup` scene whose `children` are `StatTile` scenes:

```mdx
<StatTileGroup aria-label="Usage">
  <StatTile label="Data transferred" value={842} unit="GB" delta={12.4} />
</StatTileGroup>
```

```json
{ "component": "StatTileGroup", "props": { "ariaLabel": "Usage" }, "children": [{ "component": "StatTile", "props": { "label": "Data transferred", "value": 842, "unit": "GB" } }] }
```

The JSON is a scene a band draws by name (a `console-showcase-section` with `variant: "diagram"` in its `scene` slot). A tile's `formatValue` stays Vue.

## Props

| Prop        | Type     | Default | Required | JSDoc                                                                        |
| ----------- | -------- | ------- | -------- | ---------------------------------------------------------------------------- |
| `ariaLabel` | `string` | `''`    | false    | Accessible name of the strip, such as Usage; empty leaves the group unnamed. |

## Events

_No events: the group is layout; each tile is content._

## Slots

| Slot      | Scope | Notes                                 |
| --------- | ----- | ------------------------------------- |
| `default` | —     | The StatTile cells, in reading order. |

## States

- Load states: loading, empty, not enough data and a failed load (`error`) are each tile's own; the group keeps every cell's band in line when one cell has no data, so a mixed row never moves. No match: the group has no filter; a page filter that matches nothing reaches each tile as a null `value`.
- Visual states: `default` only; loading and empty are each tile's own (`loading`, a null `value`).
- The group provides an injected context (`StatTileGroupInjectionKey`); a `StatTile` inside it sets `data-grouped`, drops its border, radius and surface, and draws `border-e` + `border-b` as dividers. The inner grid is pulled out by `-me-px -mb-px` and the root clips it (`overflow-hidden`), so the last column's end edge and the last row's bottom edge fall under the card border and every column count gets correct dividers with no `nth-child` rules.
- The root is also `group/stat-tile-group`: when any cell shows a band (`data-band-shown`, a sparkline or a placeholder), every other cell shows its gray placeholder band too (`data-band-row` on the tile's band), so the labels and figures of a mixed row stay on one line. The group counts those cells (no `:has()`, which restyled pages on scroll) during setup, so server HTML matches.
- Not applicable: `disabled`, `readonly`, `invalid`, `open`/`closed`, `error`.

## Motion & Animations

| Trigger | Animation / Transition | Token | Reduced-motion fallback |
| ------- | ---------------------- | ----- | ----------------------- |
| _none_  | —                      | —     | —                       |

## Tokens

| Region  | Token (TOKENS.md)                                           |
| ------- | ----------------------------------------------------------- |
| surface | `var(--bg-surface)`                                         |
| border  | `var(--border-default)` (card edge and the tiles' dividers) |
| shape   | `var(--shape-card)`                                         |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.2 AA)

- Pattern: a `role="group"` container named by `ariaLabel` when set; each cell stays a `StatTile`, a `role="group"` named by its label, so the reading order is the slot order.
- Keyboard map: none of its own; focusable content inside the tiles (an info `Tooltip` in `aside`) keeps its own.
- Dividers are borders, not content; they carry no meaning.
- Contrast: the divider and card border use `--border-default`, the same as a separate tile.

## Internationalization

| Key    | English source | Override prop |
| ------ | -------------- | ------------- |
| _none_         | —                   | —         |

- No built-in strings: the name comes from `ariaLabel`; the tiles carry their own.

## Right-to-left

- Layout: logical utilities only (`-me-px`, `border-e`), so the dividers sit between the cells under `dir="rtl"` too.
- Icons: none.
- Keyboard: no arrow keys.
- User data: none.

## Responsive

- Container queries: the root is the `@container/stat-tile-group`; one cell per row below its `@md`, two per row from `@md` (an odd last cell spans both columns, so no empty framed cell sits beside it), every cell in one row (`grid-flow-col auto-cols-fr`) from `@3xl`.
- Height: the root is a flex column and the cell grid is `flex-1`, so when a grid or flex row stretches the group to a taller neighbour, the cell rows share the extra height instead of leaving an empty band under them.
- Touch: no targets of its own.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; the cells stack.

## Performance

- Bundle budget: the `stat-tile-group` entry in `.size-limit.json` (a provide and one grid; `StatTile` is the consumer's own import).
- Runtime budget: none.
- Heavy parts: none.

## Examples

- Default: four tiles with deltas in one card: the overview's usage strip.
- BesideCard: justification: the stretch to a taller neighbour is layout behaviour no prop shows; the strip sits beside a taller card in a dashboard row and fills its height.
- MissingData: justification: the row rule lives in the group (a cell with no trend shows its placeholder band once a sibling draws one), so only a mixed row shows it: two sparklines, Not enough data, No data and Could not load on one line.
- Markdown: the same data as a `<StatTileGroup>` tag rendered by `DocMarkdown`. Justified: the docs channel.
- Page JSON: the same data as a `StatTileGroup` scene in a `console-showcase-section` entry rendered by `SitePage`, with the JSON shown. Justified: the site channel.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
