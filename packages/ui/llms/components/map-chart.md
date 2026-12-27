---
title: "Map Chart"
description: "Values by place on the dotted world map of `NetworkMap`: countries shaded on a five-step sequential scale (a choropleth on the dot grid) and locations drawn as bubbles whose area follows the value."
import: "@aziontech/ui/map-chart"
structure: monolithic
stability: ga
url: https://design.azion.run/components/map-chart
md_url: https://design.azion.run/components/map-chart.md
json_url: https://design.azion.run/components/map-chart.json
---

# Map Chart

> Values by place on the dotted world map of `NetworkMap`: countries shaded on a five-step sequential scale (a choropleth on the dot grid) and locations drawn as bubbles whose area follows the value. One tab stop walks every place from the highest value down, with a tooltip, a polite announcement and a table twin, so nothing on the map needs a pointer. The country shapes are a lazy chunk; the map itself adds no dependency.

- Import: `import MapChart from '@aziontech/ui/map-chart'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [map-chart.json](map-chart.json)

## Usage

```vue
<script setup>
  import MapChart from '@aziontech/ui/map-chart'

  const regions = [
    { id: 'BR', value: 48200 },
    { id: 'US', value: 31600 },
    { id: 'DE', value: 18900 }
  ]
  const points = [{ id: 'new-york', name: 'New York', lat: 40.71, lon: -74.01, value: 18400 }]
</script>

<template>
  <MapChart
    :regions="regions"
    :points="points"
    aria-label="Requests by country"
  />
</template>
```

**Three ways in**. The same data renders from a docs page as a tag (`DocMarkdown`, braced attribute values are JSON) and from the site's page JSON as the `MapChart` scene a band draws by name (a `console-showcase-section` with `variant: "diagram"` in its `scene` slot):

```mdx
<MapChart aria-label="Requests by country" regions={[{ "id": "US", "value": 48200 }]} />
```

```json
{ "component": "MapChart", "props": { "regions": [{ "id": "US", "value": 48200 }] } }
```

The function props (`formatValue`) and the events stay Vue; `valueFormat` names the format in a word, so a generated view (the `chat` channel, where a model cannot pass a function) reads values as numbers, percentages or bytes. `DocMarkdown` and the scene registry load the component as an async chunk, so neither grows unless a page uses it.

## When to use

- Requests, threats or bandwidth by country (Real-Time Metrics map card).
- Traffic by data center or by city, as bubbles.
- A regional view of either, framed with `view` (for example `south-america`).

## When not to use

- Ranking a handful of countries where the exact order matters: use `bar-list`; a map hides small countries.
- A decorative network backdrop with no data: use `network-map`.
- Values over time: use `chart`.

## Do

- Pair the map with a ranked list or a table: the map shows where, the list shows how much.
- Pass ISO 3166-1 alpha-2 codes as region ids; names come from the locale (`Intl.DisplayNames`) unless you pass `name`.
- Keep region and point ids distinct: `v-model:activeKey` holds one of them.
- Give points a status color only when the color means a state; otherwise leave the series slot.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `activeId` is now `activeKey`.

## Related

- [network-map](network-map.md): the same dot grid as decoration in marketing and empty states.
- [bar-list](bar-list.md): the ranked list that usually sits beside the map.
- [chart-card](chart-card.md): the card a dashboard map sits in; the map takes its accessible name from the card title.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `regions` | `MapChartRegion[]` | `[]` | Countries shaded by value on a five-step sequential scale. |
| `points` | `MapChartPoint[]` | `[]` | Locations drawn as bubbles sized by value. |
| `view` | `'world' \| 'americas' \| 'north-america' \| 'south-america' \| 'europe' \| 'africa' \| 'asia' \| 'oceania'` | `'world'` | Part of the world the map frames. |
| `formatValue` | `(value: number) => string` | `formatCompact` | Formats values in the tooltip, legend and table. |
| `valueFormat` | `'number' \| 'percent' \| 'bytes'` | `'number'` | How values read while `formatValue` is the default: compact numbers, a percentage (`42` reads `42%`), or bytes in the largest unit that keeps the number at or above 1 (`1.2 GB`). A custom `formatValue` wins. |
| `loading` | `boolean` | `false` | Renders a Skeleton sized to the map and suppresses interaction. |
| `refetching` | `boolean` | `false` | Holds the previous render while new data loads; only the map SVG dims, the legend and readout keep full contrast. |
| `error` | `string` | `''` | Error message; when set, the failed placeholder (danger label, message, Try again) replaces the map. |
| `emptyTitle` | `string` | `''` | Title of the empty state shown when no region or point has a value. Empty uses the locale catalog (`No data available`). |
| `emptyDescription` | `string` | `''` | Supporting line under the empty title: why the range is empty, or what to do next. |
| `tableView` | `boolean` | `false` | Shows the data table in place of the map. The table is always present for assistive tech. |
| `ariaLabel` | `string` | `''` | Accessible name of the map when it is not inside a ChartCard with a title. |

Two-way values (`v-model:activeKey`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `region-click` | `(event: MouseEvent \| KeyboardEvent, region: MapChartRegion)` | Click on a shaded country, or Enter / Space while it is active. |
| `point-click` | `(event: MouseEvent \| KeyboardEvent, point: MapChartPoint)` | Click on a bubble, or Enter / Space while it is active. |
| `retry` | `(event: MouseEvent)` | The Try again button of the failed placeholder was pressed. The button shows only while `error` is set and the consumer listens to this event; refetch here. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `empty` | — | Replaces the label card of the empty placeholder. |
| `empty-actions` | — | Actions on the label card of the empty placeholder, such as a Clear filters button. |
| `error` | — | Replaces the label card of the failed placeholder. |

## Assets

- Backdrops: every valid name is in [backdrops.md](../foundations/backdrops.md) (MCP `list_assets({ kind: "backdrops" })`). An unknown variant falls back to the component default.

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:activeKey` | `string \| null` | `null` | `update:activeKey` | The region or point under the pointer or keyboard focus. A key with no place reads as none. |

## States

- Load states of the chart family: every state keeps the chart's box, so nothing moves when data lands or fails. `loading` draws a Skeleton of the plot. Empty (`data-empty`) draws a gray placeholder in the shape of the map (a dot field) (`--chart-series-other` at 40% opacity, decorative and hidden from assistive tech) under a label card: `emptyTitle`, the optional `emptyDescription` and the `empty-actions`. A filter that matches nothing is the same state with its own copy (a no-match `emptyTitle` and a Clear filters action). A failed load (`error`, `data-error`) is never shown as empty: the same placeholder carries a danger label, Could not load, with the `error` message under it in a `role="alert"` region, and a secondary Try again button when the consumer listens to `retry`. The `empty` and `error` slots replace the label card; the placeholder stays. Not enough data: one shaded country or one bubble still reads as data, so there is no separate not-enough-data state. No match: a filter or search that matches nothing is the empty state with its own copy (a no-match `emptyTitle` such as No requests match these filters, and a Clear filters action in `empty-actions`).
- Visual states: `default`, `loading` (Skeleton at the map ratio), `error` (failed placeholder), `empty` (gray dot-field placeholder under the title, the optional description and actions, at the map ratio), `refetching` (the map SVG at 60% opacity; the legend and the readout stay at full contrast, because text at 60% opacity misses WCAG 2.1 AA), `table-view`, `active` (a place is hovered or focused; the others dim)
- `data-loading`, `data-error`, `data-empty`, `data-refetching`, `data-table-view`, `data-active`, `data-view` on the root
- `data-geometry`: `loading` | `ready` while the country shapes chunk loads (only when `regions` is set)
- `data-bin` (0 to 4) on each shaded country; `data-entered` on marks after two animation frames
- Server render and hydration: the land, the bubbles, the legend and the table render on the server; the country shading appears after the shapes chunk loads on the client, so the first client render matches the server.

- Its root carries `data-plain-ground`: it is content that must sit on a plain ground, so a `Texture` beside it hides itself, and the texture-backdrop check blocks placing it on a textured band (a texture is a backdrop for text only).

## Accessibility

- Root is a `<figure>`; the map is one tab stop: `role="group"` with `aria-roledescription="map"`, named by `ariaLabel` or the ChartCard title, described by a summary (`5 places on the map, 104K in total.`).
- Keyboard map: Right / Down move to the next place and Left / Up to the previous (countries first, then locations, each from the highest value), Home / End jump to the ends, Enter / Space fire `region-click` or `point-click`, Escape clears the active place. Escape is taken only while there is something to clear, so an idle chart leaves the key to the Dialog or Drawer around it. A reading set from the keyboard clears when focus leaves; one set by the pointer or by a synced chart stays.
- The active place and its value are announced through the page's one polite live region (`useAnnouncer`), only while this map's own pointer or keyboard set it; the tooltip follows focus as it follows the pointer.
- A place outside the framed `view`, or a country with no shape on the land grid (Japan and the smallest countries), stays in the keyboard walk, the announcement and the table, but draws no tooltip and dims nothing. A country only partly in the frame is anchored on the part that shows.
- A data table twin (name, value) is always rendered, visually hidden unless `tableView`.
- The SVG is `aria-hidden`; value never rests on color alone: the legend states the range, the tooltip and table give each value.

## Right-to-left

- Layout: geography is never mirrored; the legend and table follow the inline direction with logical utilities. The tooltip is placed in physical map coordinates (inline `left` plus translate), because SVG coordinates are physical.
- Icons: none.
- Keyboard: Left and Right swap under rtl (`logicalArrowKey`), so the key toward the inline end always moves to the next place.
- User data: names render as given.

## Responsive

- Container queries: none: the map takes the container width at the framed region's aspect ratio, up to `60dvh` tall; a tall region is fitted inside (`xMidYMid meet`), so the colour scale stays under the map.
- Narrow (≤ 640 px or a narrow container): the map scales down; the tooltip caps at `--container-3xs`.
- Touch: tapping a country or bubble activates it; every value is in the table twin and reachable from the keyboard.
- Reflow: no horizontal scroll at 320 px.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `mapChart.emptyTitle` | `No data available` | `emptyTitle` |
| `mapChart.roleDescription` | `map` | — |
| `mapChart.name` | `Name` | — |
| `mapChart.value` | `Value` | — |
| `mapChart.reading` | `{name}: {value}` | — |
| `mapChart.summary` | `{count} places on the map, {total} in total.` (plural) | `ariaLabel` (caption) |
| `mapChart.legend` | `From {min} to {max}` | — |

- Formatting: `Intl.NumberFormat` compact values and `Intl.DisplayNames` (type `region`) country names, with the locale from `ConfigProvider`.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Requests by country on the dotted network map, to show where traffic comes from. Countries take five sequential steps from the lowest to the highest value. Focus the map and use the arrow keys to read each country, highest first.

File: `examples/map-chart/default.vue`

### States

#### Loading

While the data loads: a Skeleton holds the map footprint, so nothing moves when the data lands.

File: `examples/map-chart/loading.vue`

#### Empty

When nothing matched: a gray dot field, and `empty-description` says why nothing matched.

File: `examples/map-chart/empty.vue`

#### Error

When the data failed to load: the same gray dot field with a danger Could not load label and the cause. Listen to `retry` to show Try again, which loads the map again.

File: `examples/map-chart/error.vue`

#### Refetching

While a new range loads over a map already on screen: `refetching` holds the previous map and dims only the drawn countries and bubbles, so the legend keeps its full contrast, and the figure is marked busy for assistive tech.

File: `examples/map-chart/refetching.vue`

#### Table view

When a person asks for the numbers: `table-view` shows the accessible twin, the data table that is always present for assistive tech, in place of the map.

File: `examples/map-chart/table-view.vue`

### Content

#### Points

Locations as bubbles whose area follows the value, for data centers or cities.

File: `examples/map-chart/points.vue`

#### Value format

When values are not plain counts: `valueFormat` names how values read without a function. `percent` reads `42` as `42%` and `bytes` reads `1200000000` as `1.2 GB`. A generated view uses it, since a model cannot pass `formatValue`.

File: `examples/map-chart/value-format.vue`

### Layout

#### View

When the data sits in one part of the world: `view` frames the map on it, here South America with shaded countries and bubbles together.

File: `examples/map-chart/view.vue`

### Compositions

#### Markdown

For a docs page: the same data written as a `<MapChart regions={[…]} />` tag, which `DocMarkdown` turns into a real `MapChart`. The attribute values are JSON, so a docs author copies them from the props or a page entry and never imports the component.

File: `examples/map-chart/markdown.vue`

#### Page JSON

For the marketing site: the same data in the page JSON. `MapChart` is a scene, so a band places it by name in its `scene` slot (here `console-showcase-section` with `variant: "diagram"`) and `SitePage` renders the entry with no code.

File: `examples/map-chart/page-entry.vue`
