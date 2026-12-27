---
name: donut-chart
category: chart
structure: monolithic
status: implemented
checksum: fb86188e135889d0bb9bf8df774419953360e960929e1a72028d8f6ee7025694
spec_version: 8
created: 2026-10-20
last_updated: 2026-12-27
---

# DonutChart — Component Spec

## Purpose

A part-to-whole chart drawn as a ring (donut) or a disc (pie): one slice per series, the total in the center, a legend beside it. The legend is at least 14 rem and at most `--container-3xs` (256 px) wide, so each value stays next to its name on a wide card, and when the ring and a 14 rem legend do not fit side by side (a phone, every size) the legend wraps under the ring instead of truncating its names. It shares the cartesian chart's data model, palette, legend behavior and loading / empty / error surface, so a dashboard reads as one system. Each slice is the sum of its series values, so a time series passes straight in as its share of the range.

## When to use

- Share of a small whole at a glance: top countries by blocked threats, traffic by protocol, cache hit versus miss.
- A dashboard card where the total is the headline and the split is the context.

## When NOT to use

- Comparing close values or more than six slices: use `chart` with horizontal bars; angles are hard to compare.
- Two slices: use `stat-tile` with the ratio; a two-slice pie says less than the number.
- Change over time: use `chart`.

## Related

- `chart`: the cartesian sibling; same series model, so a dataset moves between them without reshaping.
- `chart-card`: the box a dashboard donut sits in.
- `stat-tile`: the total alone, with a delta.

## Best practices

- Keep it to six slices or fewer; the seventh and beyond fold into Other automatically.
- Order series by size so the largest slice starts at the top.
- Use the center for the total and let hover or focus swap it to the active slice.
- Pair it with the bar form of the same data when exact ranks matter (the console's country pie plus ordered bar).

## Usage

```vue
<script setup>
  import DonutChart from '@aziontech/ui/donut-chart'

  const series = [
    { id: 'us', name: 'United States', values: [48200] },
    { id: 'gb', name: 'United Kingdom', values: [31600] },
    { id: 'de', name: 'Germany', values: [18900] }
  ]
</script>

<template>
  <DonutChart
    :series="series"
    total-label="Blocked threats"
    aria-label="Top WAF threat requests by country"
  />
</template>
```

**Three ways in** (decision RV-C2-1, rule `azion-ui-content-channels`). The same data renders from a docs page as a tag (`DocMarkdown`, braced attribute values are JSON) and from the site's page JSON as the `DonutChart` scene a band draws by name (a `console-showcase-section` with `variant: "diagram"` in its `scene` slot):

```mdx
<DonutChart aria-label="Threats by country" series={[{ "id": "us", "name": "United States", "values": [48210] }]} />
```

```json
{ "component": "DonutChart", "props": { "series": [{ "id": "us", "name": "United States", "values": [48210] }] } }
```

The function props (`formatValue`) and the events stay Vue. `DocMarkdown` and the scene registry load the component as an async chunk, so neither grows unless a page uses it.

## Props

| Prop               | Type                             | Default         | Required | JSDoc                                                                                                                       |
| ------------------ | -------------------------------- | --------------- | -------- | --------------------------------------------------------------------------------------------------------------------------- |
| `series`           | `ChartSeries[]`                  | `[]`            | false    | One slice per series; a slice is the sum of its values. The first six take the categorical slots, the rest fold into Other. |
| `type`             | `'donut' \| 'pie'`               | `'donut'`       | false    | Ring or solid disc.                                                                                                         |
| `size`             | `'small' \| 'medium' \| 'large'` | `'medium'`      | false    | Diameter of the ring: 128, 176 or 240 pixels.                                                                               |
| `cap`              | `number`                         | `6`             | false    | Slices kept before the rest fold into Other.                                                                                |
| `otherLabel`       | `string`                         | `''`            | false    | Name of the folded slice. Empty uses the locale catalog (`Other`).                                                          |
| `totalLabel`       | `string`                         | `''`            | false    | Caption under the total in the center. Empty uses the locale catalog (`Total`).                                             |
| `formatValue`      | `(value: number) => string`      | `formatCompact` | false    | Formats the center value and legend values.                                                                                 |
| `loading`          | `boolean`                        | `false`         | false    | Renders a circular Skeleton and suppresses interaction.                                                                     |
| `refetching`       | `boolean`                        | `false`         | false    | Holds the previous render while new data loads; only the ring dims, the center and legend text keep full contrast.          |
| `error`            | `string`                         | `''`            | false    | Error message; when set, the failed placeholder (danger label, message, Try again) replaces the ring.                       |
| `emptyTitle`       | `string`                         | `''`            | false    | Title of the empty state shown when every slice is zero. Empty uses the locale catalog (`No data available`).               |
| `emptyDescription` | `string`                         | `''`            | false    | Supporting line under the empty title: why the range is empty, or what to do next.                                          |
| `tableView`        | `boolean`                        | `false`         | false    | Shows the data table in place of the ring. The table is always present for assistive tech.                                  |
| `ariaLabel`        | `string`                         | `''`            | false    | Accessible name of the chart.                                                                                               |

## v-model

| Model                  | Type             | Default | Emits                 | Notes                                                                                |
| ---------------------- | ---------------- | ------- | --------------------- | ------------------------------------------------------------------------------------ |
| `v-model:activeIndex`  | `number \| null` | `null`  | `update:activeIndex`  | The slice under the pointer or keyboard focus. An index with no slice reads as none. |
| `v-model:hiddenSeries` | `string[]`       | `[]`    | `update:hiddenSeries` | Ids of slices the legend has hidden.                                                 |

## Events

| Event           | Payload                                                     | Notes                                                                                                                                                        |
| --------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `slice-click`   | `(event: MouseEvent \| KeyboardEvent, series: ChartSeries)` | Click on a slice, or Enter / Space on the focused chart; `series` is the consumer's own series object.                                                       |
| `legend-toggle` | `(event: MouseEvent, series: ChartSeries)`                  | A legend entry toggled.                                                                                                                                      |
| `retry`         | `(event: MouseEvent)`                                       | The Try again button of the failed placeholder was pressed. The button shows only while `error` is set and the consumer listens to this event; refetch here. |

## Slots

| Slot            | Scope                                            | Notes                                                                                                                                 |
| --------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| `center`        | `{ total: number; active: ChartSeries \| null }` | Replaces the center readout.                                                                                                          |
| `empty`         | —                                                | Replaces the label card of the empty placeholder.                                                                                     |
| `empty-actions` | —                                                | Actions on the label card of the empty placeholder, such as a Clear filters button or a setup link. Ignored when `empty` replaces it. |
| `error`         | —                                                | Replaces the label card of the failed placeholder.                                                                                    |

## States

- Load states of the chart family (decision R1-L7-1, roadmap 1.11): every state keeps the chart's box, so nothing moves when data lands or fails. `loading` draws a Skeleton of the plot. Empty (`data-empty`) draws a gray placeholder in the shape of the ring (`--chart-series-other` at 40% opacity, decorative and hidden from assistive tech) under a label card: `emptyTitle`, the optional `emptyDescription` and the `empty-actions`. A filter that matches nothing is the same state with its own copy (a no-match `emptyTitle` and a Clear filters action). A failed load (`error`, `data-error`) is never shown as empty: the same placeholder carries a danger label, Could not load, with the `error` message under it in a `role="alert"` region, and a secondary Try again button when the consumer listens to `retry`. The `empty` and `error` slots replace the label card; the placeholder stays. Not enough data: one slice is a full ring and still reads as data, so there is no separate not-enough-data state. No match: a filter or search that matches nothing is the empty state with its own copy (a no-match `emptyTitle` such as No requests match these filters, and a Clear filters action in `empty-actions`).
- Visual states: `default`, `loading` (circular Skeleton), `error` (failed placeholder), `empty` (gray ring placeholder under the title, the optional description and actions, holding the ring's footprint), `refetching` (the ring SVG at 60% opacity; the center and the legend stay at full contrast, because text at 60% opacity misses WCAG 2.1 AA), `table-view`, `active` (a slice hovered or focused)
- `data-type`: `donut` | `pie`; `data-size`: `small` | `medium` | `large`
- `data-loading`, `data-error`, `data-empty`, `data-refetching`, `data-table-view` mirror the state
- `data-entered` on each slice flips after two animation frames to run the sweep
- `data-active` on the active slice, `data-dimmed` on the others
- Reflow: the visually hidden table twin sits inside an `sr-only` box so its intrinsic width never adds horizontal overflow at 320 px.

- Its root carries `data-plain-ground`: it is content that must sit on a plain ground, so a `Texture` beside it hides itself, and the texture-backdrop check blocks placing it on a textured band (a texture is a backdrop for text only, RV-T2-1).

## Motion & Animations

| Trigger                       | Animation / Transition                                                                                                                                   | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| slice sweep on entrance       | `transition-all duration-slow-02 ease-productive-entrance`, each arc grows from zero length on `data-entered`, staggered per slice by `transition-delay` | `slow-02` · `productive-entrance`                      | `motion-reduce:transition-none` |
| active slice lift, others dim | `transition-all duration-fast-02 ease-productive-entrance`                                                                                               | `fast-02` · `productive-entrance`                      | `motion-reduce:transition-none` |
| refetch hold                  | ring SVG `transition-opacity duration-moderate-01`                                                                                                       | `moderate-01`                                          | `motion-reduce:transition-none` |

## Tokens

| Region                       | Token (TOKENS.md)                                                                                                      |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| slices                       | `var(--chart-series-1)` … `var(--chart-series-8)`, `var(--chart-series-other)`                                         |
| status slices                | `var(--chart-status-danger)`, `var(--chart-status-success)`, `var(--chart-status-warning)`, `var(--chart-status-info)` |
| slice gap                    | `var(--bg-surface)`                                                                                                    |
| center value                 | `.text-big-number-sm`, `tabular-nums`; the small ring steps down to `.text-label-code-md` so the value clears the ring |
| center caption, legend names | `.text-body-sm` (`.text-body-xs` in the small ring), `var(--text-muted)`, `var(--text-default)`                        |
| legend values and shares     | `.text-label-code-md`, `tabular-nums`, `var(--text-muted)`                                                             |
| spacing                      | `var(--spacing-xs)`, `var(--spacing-sm)`, `var(--spacing-md)`                                                          |
| focus                        | `var(--ring-color)`                                                                                                    |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up                                           |
| -------------- | ------------------- | --------------------------------------------------- |
| _none_         | —                   | The `--chart-*` role ships with the chart category. |

## Accessibility (WCAG 2.1 AA)

- Root is a `<figure>`; the ring is one tab stop, `role="group"` with `aria-roledescription="chart"`, named by `ariaLabel`, else by the enclosing ChartCard title (`aria-labelledby`); inside a ChartCard with a description it is also described by that description, before its own summary.
- Keyboard map: Left / Right (or Up / Down) move between slices, with Left and Right swapped under `dir="rtl"` (`logicalArrowKey`, as `chart`, `tracker` and `map-chart`), Home / End jump, Enter / Space fire `slice-click`, Escape clears the active slice. Escape is taken only while there is something to clear, so an idle chart leaves the key to the Dialog or Drawer around it. A reading set from the keyboard clears when focus leaves; one set by the pointer or by a synced chart stays.
- Legend entries draw 24 px but take pointer input over 40 px (a transparent `before:` hit area); on a coarse pointer they grow to 44 px tall, since stacked rows would overlap a hit area (TT01).
- Touch: a tap on a slice fires `slice-click` and keeps the slice active after the finger lifts, until a tap outside the ring; a mouse or a hovering pen clears it on leave.
- The active slice name, value and share are announced through the page's one polite live region (`useAnnouncer`), only while this chart's own pointer or keyboard set the slice.
- A data table twin is always rendered, visually hidden unless `tableView`.
- The ring SVG is `aria-hidden`; the legend names every slice with its value and share, so identity never rests on color.
- Legend entries are buttons with `aria-pressed`, at least 24px tall; visible focus ring (`focus-ring`).
- `motion-reduce:transition-none` on every transition.

## Examples

- Default: donut of the top countries with the total in the center.
- Pie: `type="pie"`, the solid disc with no center readout.
- Sizes: composite: `small`, `medium`, `large`.
- Loading: `loading`.
- Empty: every slice zero, with its own copy.
- NoMatch: filtered to nothing, with a Clear filters action.
- Error: `error` set; Try again shows because the example listens to `retry`.
- Refetching: `refetching` over a drawn ring, only the ring dims.
- Markdown: the same data as a `<DonutChart>` tag rendered by `DocMarkdown`. Justified: the docs channel (RV-C2-1).
- Page JSON: the same data as a `DonutChart` scene in a `console-showcase-section` entry rendered by `SitePage`, with the JSON shown. Justified: the site channel (RV-C2-1).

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
