---
name: stat-tile
category: chart
structure: monolithic
status: implemented
checksum: 7fb1be43e728e05bc95b90e6dbb1e30d19acb33d3918af183c09c3d44bd21d54
spec_version: 19
created: 2026-10-20
last_updated: 2026-12-27
---

# StatTile — Component Spec

## Purpose

Use StatTile to show one headline metric (figure, delta, sparkline) in product UI; the strip of related metrics is a StatTileGroup, one value against a range with thresholds is a GaugeChart, and a money amount on its own is a CurrencyAmount.

A KPI tile: a label, one big figure that counts up into place with an optional muted unit, an optional delta `Tag` against a named period, and an optional sparkline that bleeds to the tile's edges along its bottom. The delta reads good or bad for the metric, not merely up or down: `inverse` flips the polarity for metrics where a rise is bad (threats, errors, latency). A row of tiles sits above a dashboard's charts; without a `trend` the tile is the figure alone, the shape a usage strip uses. Inside a `StatTileGroup` the tiles become the cells of one card, split by dividers, with the delta aligned to the cell's end. `variant` picks the figure face: `mono` (the big-number mono figure of a usage strip) or `sans` (the large heading figure of a traffic summary).

## When to use

- The headline numbers of a dashboard: total requests, blocked threats, cache hit ratio, error rate.
- A single value whose change matters more than its history; the sparkline adds the shape of that history.

## When NOT to use

- The history itself is the point: use `chart`.
- A share of a whole: use `donut-chart`.
- Marketing figures on a site band: use `stats`.

## Related

- `chart`: the full history behind a tile.
- `chart-card`: the box for a chart; a tile is its own small surface and does not sit in one.
- `stats`: the marketing figure band, with no delta and no live data.
- `spark-chart`: the sparkline the tile draws its `trend` with; use it alone for a trend beside a number in a list or table.
- `tag`: the delta renders as a `Tag`; the empty band's "No data" is a `Tag` too.
- `stat-tile-group`: one card split into cells, one per tile: the KPI strip of an overview.

## Best practices

- Name the comparison period in `deltaLabel` ("vs previous 24 hours"); a bare percentage is ambiguous.
- Set `inverse` on every metric where a rise is bad, so a growing threat count reads as a regression.
- Keep the label in sentence case with no trailing colon.
- Put the unit in `unit` ("GB", "ms", "%"), not inside `formatValue`, so it reads muted beside the figure.
- Leave `trend` out for a strip of figures with no history; the tile then has no chart band. In a row where some tiles have a trend, the others draw the gray placeholder band by themselves; do not fake a trend for them.
- Give the sparkline the same buckets as the chart below it, about twelve points.
- For a KPI strip that reads as one band (an overview's usage row), put the tiles in a `StatTileGroup`; do not hand-build the card, the grid or the dividers. Separate tiles are for figures that stand alone.
- Use `variant="mono"` (default) for usage figures with a delta, `variant="sans"` for a summary row of plain figures (requests, data transferred, error rate) above its charts. Keep one variant per row.
- Pass the delta as the raw percentage (`12.4`); the tile prints at most two decimals and drops trailing zeros (`+12.4%`, `+3%`).
- When the metric is itself a rate (cache hit ratio, error rate), pass the difference of the two rates with `deltaUnit="points"`: the tile prints `+2 pp` and reads "+2 percentage points", so a move from 80% to 82% is not misread as a 2% relative rise.

## Usage

```vue
<script setup>
  import StatTile from '@aziontech/ui/stat-tile'
</script>

<template>
  <StatTile
    label="Blocked threats"
    :value="48210"
    :delta="12.4"
    delta-label="vs previous 24 hours"
    inverse
    :trend="[310, 290, 340, 380, 360, 420, 410, 470, 450, 520, 500, 560]"
  />
</template>
```

**Three ways in** (decision RV-C2-1, rule `azion-ui-content-channels`). The same data renders from a docs page as a tag (`DocMarkdown`, braced attribute values are JSON) and from the site's page JSON as the `StatTile` scene a band draws by name (a `console-showcase-section` with `variant: "diagram"` in its `scene` slot):

```mdx
<StatTile label="Blocked threats" value={48210} delta={12.4} />
```

```json
{ "component": "StatTile", "props": { "label": "Blocked threats", "value": 48210, "delta": 12.4 } }
```

The function props (`formatValue`) and the events stay Vue. `DocMarkdown` and the scene registry load the component as an async chunk, so neither grows unless a page uses it.

## Props

| Prop          | Type                        | Default         | Required | JSDoc                                                                                                                                                                 |
| ------------- | --------------------------- | --------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`       | `string`                    | `''`            | false    | Metric name, in sentence case. Fallback for the default slot.                                                                                                         |
| `value`       | `number \| null`            | `null`          | false    | The current value. It counts up from the previous value on change; null renders a dash.                                                                               |
| `formatValue` | `(value: number) => string` | `formatCompact` | false    | Formats the figure.                                                                                                                                                   |
| `variant`     | `StatTileVariant`           | `'mono'`        | false    | Figure face: `mono` is the big-number mono figure, `sans` the large heading figure.                                                                                   |
| `unit`        | `string`                    | `''`            | false    | Unit read after the figure, smaller and in a muted sans tone. Empty hides it.                                                                                         |
| `delta`       | `number \| null`            | `null`          | false    | Signed change against the named period, in percent, printed with at most two decimals and no trailing zeros. Null hides the delta.                                    |
| `deltaUnit`   | `'percent' \| 'points'`     | `'percent'`     | false    | What the delta counts: a relative change in percent, or an absolute change of a rate in percentage points (pp), as a cache hit ratio moving from 80% to 82% is +2 pp. |
| `deltaLabel`  | `string`                    | `''`            | false    | The comparison period, read after the delta.                                                                                                                          |
| `inverse`     | `boolean`                   | `false`         | false    | A rise is bad for this metric; flips the delta between success and danger.                                                                                            |
| `trend`       | `(number \| null)[]`        | `[]`            | false    | Sparkline values, oldest first. Under two points draws a gray placeholder curve; empty leaves the figure alone unless a sibling in its group draws a band.            |
| `loading`     | `boolean`                   | `false`         | false    | Renders Skeleton lines in place of the figure, delta and sparkline.                                                                                                   |
| `error`       | `string`                    | `''`            | false    | Why the value failed to load. When set, the tile shows a dash and a neutral band that says it could not load, never No data.                                          |

## Events

_No events: a tile is content; wrap it in a link or button to make it interactive._

## Slots

| Slot      | Scope | Notes                                                              |
| --------- | ----- | ------------------------------------------------------------------ |
| `default` | —     | Replaces the label text.                                           |
| `aside`   | —     | Trailing content beside the label, such as an info icon or a menu. |

## States

- Load states (ST-BAND, roadmap 1.11): the tile keeps its box in every state. `loading` draws Skeleton lines and keeps a band given a `trend`; empty (`value` null) draws a dash, over the placeholder band marked No data when the tile or its group draws bands; not enough data (a trend under two points) draws the placeholder band marked Not enough data; a failed load (`error`) draws a dash over the band marked Could not load (or beside the figure when neither the tile nor its group draws a band), never No data, neutral because the page's one danger `Alert` explains it and offers Try again (A5-F12-2). No match: a tile has no filter; a page filter that matches nothing is a null `value`, the empty state.
- Visual states: `default`, `loading` (Skeleton), `error`, `empty value`, `not enough data`. A tile never shows a band without a graph: the band under the figure (48px, `data-band`) draws the sparkline when `trend` has two or more points, and otherwise a gray placeholder curve (`spark-chart` `color="other"` at 40% opacity, a fixed gentle wave drawn from zero so it sits low, decorative and hidden from assistive tech) with a centred `Tag` that says why: `not-enough-data` ("Not enough data", neutral) when the value is there but the trend has under two points; `no-data` ("No data", neutral) when `value` is null and the tile has a `trend` (or a sibling in its group shows a band), under the dash; `error` ("Could not load", neutral, because the danger `Alert` that explains the failure and offers Try again belongs to the page, A5-F12-2) when `error` is set, over a dash, with the delta and the sparkline hidden, `data-error` set and the figure's accessible text reading "Could not load." followed by the `error` message; `loading` (the curve with no label) while `loading`, and `loading` wins over `error`.
- When the band shows: for every kind when `trend` is not empty, `no-data` included: a chartless tile whose `value` is null reads as a dash and keeps its height, never a band that grows it (F12-PV-4, console review V2.1) (a tile with no `trend` that fails, alone or in a group with no bands, keeps its height: a dash and the Could not load `Tag` in its delta slot, R1-F2-1) (a tile that is loading keeps its band when it is given a `trend`, so nothing moves when the data lands; pass a row of nulls while loading). An empty `trend` leaves the figure alone, the shape of a usage strip. Inside a `StatTileGroup` a tile with no band still renders its placeholder band hidden, and shows it (`data-band-row`) as soon as any cell in the group shows a band (counted by the group, no `:has()`), so a mixed row keeps every label and figure on one line. The figure block is top-aligned in every tile.
- Why a placeholder curve (reverses FR07, owner 2026-11-22): a cell without a graph in a row of graphs reads as broken, and a band that comes and goes moves the row. The curve is the reference systems' chart-shaped placeholder (Carbon Charts skeletons, Infragistics skeleton charts, Dynatrace chart states, Preline chart-shaped empty states); it is gray, faint and always labelled, so it does not read as data.
- The delta `Tag` severity follows the trend: `success` when good, `danger` when bad, `neutral` when flat
- `data-loading` mirrors `loading`; `data-variant` mirrors `variant` (`mono` | `sans`)
- `data-grouped` is set when the tile sits in a `StatTileGroup` (injected, no prop): the tile drops its own border, radius and surface, draws its end and bottom edges as the cell dividers, and aligns the delta to the end of the figure row
- The figure row is laid out from the tile's width alone, never from the figure's: from `var(--container-3xs)` (256px) of tile width with the `mono` figure, and from `var(--container-sm)` (384px) with the larger `sans` one, the delta stays on the figure line (its label truncates), and below it the delta sits under the figure, where the period is read in full (decision A9-KPI-1). A web font arriving after first paint therefore never re-wraps the row and shifts the page
- `data-carded` is a fallback, not a placement to build: a tile never sits in a `ChartCard` (decision A5-F05-4; it is its own small surface). If one is placed there anyway, outside a group, the tile sets `data-carded` (injected, no prop) and drops its border, radius and surface, so the frame never doubles
- `data-trend` on the delta: `good` | `bad` | `flat`, `flat` when the change rounds to zero
- Responsive: the root is the `@container/stat-tile`; below `@3xs` of the tile the padding tightens to `--spacing-sm`.
- Server render and hydration: the first render shows the final figure on the server and in the browser, so the two match and the HTML carries the value. The count-up from 0 starts on mount (skipped under `prefers-reduced-motion`); later changes count up from the previous value. The figure box keeps the final figure's width (an invisible copy of it sizes the box), so the count-up never rewraps the row or moves the sparkline.

- Its root carries `data-plain-ground`: it is content that must sit on a plain ground, so a `Texture` beside it hides itself, and the texture-backdrop check blocks placing it on a textured band (a texture is a backdrop for text only, RV-T2-1).

## Motion & Animations

| Trigger            | Animation / Transition                                                                                                                                | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback                                                 |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------- |
| value change       | count-up from the previous value over `slow-01`, eased with `productive-entrance`, driven by `requestAnimationFrame` in `composables/use-count-up.ts` | `slow-01` · `productive-entrance`                      | skipped under `prefers-reduced-motion`; the final value renders at once |
| sparkline entrance | owned by `spark-chart` (its line draws in over `slow-02`)                                                                                             | `slow-02` · `productive-entrance`                      | `motion-reduce:transition-none` inside `spark-chart`                    |

## Tokens

| Region           | Token (TOKENS.md)                                                                                                                                                                               |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| surface          | `var(--bg-surface)`, `var(--border-default)`, `var(--shape-card)`; grouped: no surface, `var(--border-default)` end and bottom dividers; misplaced in a ChartCard: no border, radius or surface |
| label            | `.text-label-sm`, `var(--text-muted)`                                                                                                                                                           |
| figure           | `mono`: `.text-big-number-sm`; `sans`: `.text-heading-lg`; `var(--text-default)`                                                                                                                |
| unit             | `mono`: `.text-body-xs`; `sans`: `.text-body-md`; `var(--text-muted)`                                                                                                                           |
| delta            | `tag` at `size="small"` (`success` / `danger` / `neutral`); period in `.text-label-sm`, `var(--text-muted)`                                                                                     |
| sparkline        | `spark-chart` at `size="medium"`, area variant, `var(--chart-series-1)`, edge to edge, oldest point at the inline start (mirrored under `dir="rtl"`)                                            |
| placeholder band | `spark-chart` `color="other"` (`--chart-series-other`) at 40% opacity, `tag` `severity="neutral"` at `size="small"`                                                                             |
| spacing          | `var(--spacing-2xs)`, `var(--spacing-xs)`, `var(--spacing-md)`                                                                                                                                  |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- The tile is a `role="group"` named by its label (`aria-labelledby`), not a region landmark, so a strip of KPI tiles adds no landmarks.
- The animated figure and its unit are `aria-hidden`; a visually hidden copy holds the final formatted value with its unit, so assistive tech never reads a ticking number.
- The delta pairs an arrow icon and a signed value with its period, and a visually hidden word (better / worse), so its meaning never rests on color. A points delta hides the `pp` abbreviation from assistive tech and reads the unit in full (`statTile.pointsSpoken`, "percentage points"; the visible abbreviation is `statTile.points`).
- The sparkline and the placeholder curve are decorative `spark-chart`s (`aria-hidden`); the figure, the delta and the band's `Tag` (Not enough data, No data, Could not load) carry the information.
- Proportional figures on the big number; `tabular-nums` on the delta.
- Right-to-left: the figure with its unit and the signed delta are left-to-right isolates (`dir="ltr"`), so `110 GB` and `+10.5%` keep their order inside a right-to-left page.
- Text contrast at least 4.5:1 in both themes.

## Examples

- Default: a tile with a delta and a sparkline, `variant="mono"`; the rise is bad with `inverse`.
- Sans: `variant="sans"`, the large heading figure.
- GoodDelta: a good rise.
- FlatDelta: a flat change.
- Loading: `loading`.
- Empty: `value` null with no delta and no trend: a dash, announced as No value, over the gray placeholder curve marked No data.
- Error: `error`, with and without a trend: a dash and the band or tag marked Could not load.
- NotEnoughData: a trend with one point: the gray placeholder curve marked Not enough data.
- WithoutDelta: no `delta`: the figure alone.
- CountUp: a value that changes on a button press; excluded from visual regression because the count-up is timer driven, Default is its static sibling.
- Markdown: the same data as a `<StatTile>` tag rendered by `DocMarkdown`. Justified: the docs channel (RV-C2-1).
- Page JSON: the same data as a `StatTile` scene in a `console-showcase-section` entry rendered by `SitePage`, with the JSON shown. Justified: the site channel (RV-C2-1).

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
