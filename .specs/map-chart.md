---
name: map-chart
category: chart
structure: monolithic
status: implemented
spec_version: 9
template: 2
checksum: 061d6934da0bde8619d626dbe78ee2338acf7b6ced1987758a8a70f73a120bf5
created: 2026-11-11
last_updated: 2026-12-27
---

# MapChart — Component Spec

## Purpose

Values by place on the dotted world map of `NetworkMap`: countries shaded on a five-step sequential scale (a choropleth on the dot grid) and locations drawn as bubbles whose area follows the value. One tab stop walks every place from the highest value down, with a tooltip, a polite announcement and a table twin, so nothing on the map needs a pointer. The country shapes are a lazy chunk; the map itself adds no dependency.

## When to use

- Requests, threats or bandwidth by country (Real-Time Metrics map card).
- Traffic by data center or by city, as bubbles.
- A regional view of either, framed with `view` (for example `south-america`).

## When NOT to use

- Ranking a handful of countries where the exact order matters: use `bar-list`; a map hides small countries.
- A decorative network backdrop with no data: use `network-map`.
- Values over time: use `chart`.

## Related

- `network-map`: the same dot grid as decoration in marketing and empty states.
- `bar-list`: the ranked list that usually sits beside the map.
- `chart-card`: the card a dashboard map sits in; the map takes its accessible name from the card title.

## Best practices

- Pair the map with a ranked list or a table: the map shows where, the list shows how much.
- Pass ISO 3166-1 alpha-2 codes as region ids; names come from the locale (`Intl.DisplayNames`) unless you pass `name`.
- Keep region and point ids distinct: `v-model:activeKey` holds one of them.
- Give points a status color only when the color means a state; otherwise leave the series slot.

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

**Three ways in** (decision RV-C2-1, rule `azion-ui-content-channels`). The same data renders from a docs page as a tag (`DocMarkdown`, braced attribute values are JSON) and from the site's page JSON as the `MapChart` scene a band draws by name (a `console-showcase-section` with `variant: "diagram"` in its `scene` slot):

```mdx
<MapChart aria-label="Requests by country" regions={[{ "id": "US", "value": 48200 }]} />
```

```json
{ "component": "MapChart", "props": { "regions": [{ "id": "US", "value": 48200 }] } }
```

The function props (`formatValue`) and the events stay Vue; `valueFormat` names the format in a word, so a generated view (the `chat` channel, where a model cannot pass a function) reads values as numbers, percentages or bytes. `DocMarkdown` and the scene registry load the component as an async chunk, so neither grows unless a page uses it.

## Props

| Prop               | Type                                                                                                         | Default         | Required | JSDoc                                                                                                                                                                                                           |
| ------------------ | ------------------------------------------------------------------------------------------------------------ | --------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `regions`          | `MapChartRegion[]`                                                                                           | `[]`            | false    | Countries shaded by value on a five-step sequential scale.                                                                                                                                                      |
| `points`           | `MapChartPoint[]`                                                                                            | `[]`            | false    | Locations drawn as bubbles sized by value.                                                                                                                                                                      |
| `view`             | `'world' \| 'americas' \| 'north-america' \| 'south-america' \| 'europe' \| 'africa' \| 'asia' \| 'oceania'` | `'world'`       | false    | Part of the world the map frames.                                                                                                                                                                               |
| `formatValue`      | `(value: number) => string`                                                                                  | `formatCompact` | false    | Formats values in the tooltip, legend and table.                                                                                                                                                                |
| `valueFormat`      | `'number' \| 'percent' \| 'bytes'`                                                                           | `'number'`      | false    | How values read while `formatValue` is the default: compact numbers, a percentage (`42` reads `42%`), or bytes in the largest unit that keeps the number at or above 1 (`1.2 GB`). A custom `formatValue` wins. |
| `loading`          | `boolean`                                                                                                    | `false`         | false    | Renders a Skeleton sized to the map and suppresses interaction.                                                                                                                                                 |
| `refetching`       | `boolean`                                                                                                    | `false`         | false    | Holds the previous render while new data loads; only the map SVG dims, the legend and readout keep full contrast.                                                                                               |
| `error`            | `string`                                                                                                     | `''`            | false    | Error message; when set, the failed placeholder (danger label, message, Try again) replaces the map.                                                                                                            |
| `emptyTitle`       | `string`                                                                                                     | `''`            | false    | Title of the empty state shown when no region or point has a value. Empty uses the locale catalog (`No data available`).                                                                                        |
| `emptyDescription` | `string`                                                                                                     | `''`            | false    | Supporting line under the empty title: why the range is empty, or what to do next.                                                                                                                              |
| `tableView`        | `boolean`                                                                                                    | `false`         | false    | Shows the data table in place of the map. The table is always present for assistive tech.                                                                                                                       |
| `ariaLabel`        | `string`                                                                                                     | `''`            | false    | Accessible name of the map when it is not inside a ChartCard with a title.                                                                                                                                      |

`MapChartRegion` is `{ id: string; value: number | null; name?: string }`; `MapChartPoint` is `{ id: string; name: string; lat: number; lon: number; value: number; color?: ChartColor }`.

## v-model

| Model               | Type             | Default | Emits              | Notes                                                                                       |
| ------------------- | ---------------- | ------- | ------------------ | ------------------------------------------------------------------------------------------- |
| `v-model:activeKey` | `string \| null` | `null`  | `update:activeKey` | The region or point under the pointer or keyboard focus. A key with no place reads as none. |

## Events

| Event          | Payload                                                        | Notes                                                                                                                                                        |
| -------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `region-click` | `(event: MouseEvent \| KeyboardEvent, region: MapChartRegion)` | Click on a shaded country, or Enter / Space while it is active.                                                                                              |
| `point-click`  | `(event: MouseEvent \| KeyboardEvent, point: MapChartPoint)`   | Click on a bubble, or Enter / Space while it is active.                                                                                                      |
| `retry`        | `(event: MouseEvent)`                                          | The Try again button of the failed placeholder was pressed. The button shows only while `error` is set and the consumer listens to this event; refetch here. |

## Slots

| Slot            | Scope | Notes                                                                               |
| --------------- | ----- | ----------------------------------------------------------------------------------- |
| `empty`         | —     | Replaces the label card of the empty placeholder.                                   |
| `empty-actions` | —     | Actions on the label card of the empty placeholder, such as a Clear filters button. |
| `error`         | —     | Replaces the label card of the failed placeholder.                                  |

## States

- Load states of the chart family (decision R1-L7-1, roadmap 1.11): every state keeps the chart's box, so nothing moves when data lands or fails. `loading` draws a Skeleton of the plot. Empty (`data-empty`) draws a gray placeholder in the shape of the map (a dot field) (`--chart-series-other` at 40% opacity, decorative and hidden from assistive tech) under a label card: `emptyTitle`, the optional `emptyDescription` and the `empty-actions`. A filter that matches nothing is the same state with its own copy (a no-match `emptyTitle` and a Clear filters action). A failed load (`error`, `data-error`) is never shown as empty: the same placeholder carries a danger label, Could not load, with the `error` message under it in a `role="alert"` region, and a secondary Try again button when the consumer listens to `retry`. The `empty` and `error` slots replace the label card; the placeholder stays. Not enough data: one shaded country or one bubble still reads as data, so there is no separate not-enough-data state. No match: a filter or search that matches nothing is the empty state with its own copy (a no-match `emptyTitle` such as No requests match these filters, and a Clear filters action in `empty-actions`).
- Visual states: `default`, `loading` (Skeleton at the map ratio), `error` (failed placeholder), `empty` (gray dot-field placeholder under the title, the optional description and actions, at the map ratio), `refetching` (the map SVG at 60% opacity; the legend and the readout stay at full contrast, because text at 60% opacity misses WCAG 2.1 AA), `table-view`, `active` (a place is hovered or focused; the others dim)
- `data-loading`, `data-error`, `data-empty`, `data-refetching`, `data-table-view`, `data-active`, `data-view` on the root
- `data-geometry`: `loading` | `ready` while the country shapes chunk loads (only when `regions` is set)
- `data-bin` (0 to 4) on each shaded country; `data-entered` on marks after two animation frames
- Server render and hydration: the land, the bubbles, the legend and the table render on the server; the country shading appears after the shapes chunk loads on the client, so the first client render matches the server.

- Its root carries `data-plain-ground`: it is content that must sit on a plain ground, so a `Texture` beside it hides itself, and the texture-backdrop check blocks placing it on a textured band (a texture is a backdrop for text only, RV-T2-1).

## Motion & Animations

| Trigger                  | Animation / Transition                                                                   | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| ------------------------ | ---------------------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| marks entrance           | `transition-opacity duration-slow-01 ease-productive-entrance`, 0 to 1 on `data-entered` | `slow-01` · `productive-entrance`                      | `motion-reduce:transition-none` |
| active dim, refetch hold | `transition-opacity duration-moderate-01`                                                | `moderate-01`                                          | `motion-reduce:transition-none` |

## Tokens

| Region                   | Token (TOKENS.md)                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------- |
| land dots                | `var(--chart-axis)`                                                                   |
| country steps 1 to 5     | `var(--chart-sequential-3)` … `var(--chart-sequential-7)`                             |
| bubbles                  | `var(--chart-series-*)`, `var(--chart-status-*)`                                      |
| bubble ring, active ring | `var(--bg-surface)`, `var(--text-default)`                                            |
| tooltip                  | `var(--chart-tooltip-bg)`, `var(--chart-tooltip-text)`, `var(--chart-tooltip-border)` |
| legend labels            | `.text-label-sm`, `var(--text-muted)`                                                 |
| focus                    | `var(--ring-color)`                                                                   |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up                                                                                               |
| -------------- | ------------------- | ------------------------------------------------------------------------------------------------------- |
| _none_         | —                   | Uses the `--chart-*` role; the sequential ramp inverts in dark so the highest step is the most visible. |

## Accessibility (WCAG 2.1 AA)

- Root is a `<figure>`; the map is one tab stop: `role="group"` with `aria-roledescription="map"`, named by `ariaLabel` or the ChartCard title, described by a summary (`5 places on the map, 104K in total.`).
- Keyboard map: Right / Down move to the next place and Left / Up to the previous (countries first, then locations, each from the highest value), Home / End jump to the ends, Enter / Space fire `region-click` or `point-click`, Escape clears the active place. Escape is taken only while there is something to clear, so an idle chart leaves the key to the Dialog or Drawer around it. A reading set from the keyboard clears when focus leaves; one set by the pointer or by a synced chart stays.
- The active place and its value are announced through the page's one polite live region (`useAnnouncer`), only while this map's own pointer or keyboard set it; the tooltip follows focus as it follows the pointer.
- A place outside the framed `view`, or a country with no shape on the land grid (Japan and the smallest countries), stays in the keyboard walk, the announcement and the table, but draws no tooltip and dims nothing. A country only partly in the frame is anchored on the part that shows.
- A data table twin (name, value) is always rendered, visually hidden unless `tableView`.
- The SVG is `aria-hidden`; value never rests on color alone: the legend states the range, the tooltip and table give each value.
- Visible focus: `focus-ring` on the map.
- `motion-reduce:transition-none` on every transition.

## Internationalization

| Key                        | English source                                          | Override prop         |
| -------------------------- | ------------------------------------------------------- | --------------------- |
| `mapChart.emptyTitle`      | `No data available`                                     | `emptyTitle`          |
| `mapChart.roleDescription` | `map`                                                   | —                     |
| `mapChart.name`            | `Name`                                                  | —                     |
| `mapChart.value`           | `Value`                                                 | —                     |
| `mapChart.reading`         | `{name}: {value}`                                       | —                     |
| `mapChart.summary`         | `{count} places on the map, {total} in total.` (plural) | `ariaLabel` (caption) |
| `mapChart.legend`          | `From {min} to {max}`                                   | —                     |

- Formatting: `Intl.NumberFormat` compact values and `Intl.DisplayNames` (type `region`) country names, with the locale from `ConfigProvider`.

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

## Performance

- Bundle budget: `map-chart` 18 KB gzip for the initial chunk (the land grid is ~5 KB of it); the country shapes are a separate async chunk of ~4.7 KB gzip, loaded only when `regions` is set.
- Runtime budget: every country plus 1,000 bubbles mount and walk within the `map-chart-1k-points` scenario of `perf-budgets.json`; no per-frame work, and the colour domain is a loop, never an argument spread.
- Heavy parts: country shapes, lazy (`import('./map-chart-countries')`, loaded by `composables/use-map-chart-geometry.ts` once the map has regions). They are derived from Natural Earth country polygons (public domain) through the Console Kit map data, sampled onto the `NetworkMap` dot grid.

## Examples

- Default: requests by country.
- Loading: `loading`, the Skeleton at the map ratio.
- Empty: no data with `emptyDescription`: the gray dot field.
- Error: `error` with a `retry` listener: the failed placeholder and Try again.
- Refetching: `refetching` over a drawn map, only the map SVG dims.
- TableView: `tableView` shows the data table in place of the map.
- Points: requests by data center as bubbles.
- Value format: the countries as percentages with `valueFormat="percent"`.
- View: South America with countries and bubbles.
- Markdown: the same data as a `<MapChart>` tag rendered by `DocMarkdown`. Justified: the docs channel (RV-C2-1).
- Page JSON: the same data as a `MapChart` scene in a `console-showcase-section` entry rendered by `SitePage`, with the JSON shown. Justified: the site channel (RV-C2-1).

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const kindClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond Default + Types + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Types/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
