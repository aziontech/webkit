---
title: "Bar List"
description: "Use BarList for a ranked top-N breakdown inside a chart card; a list of mixed rows with actions is Item rows."
import: "@aziontech/ui/bar-list"
structure: monolithic
stability: ga
url: https://design.azion.run/components/bar-list
md_url: https://design.azion.run/components/bar-list.md
json_url: https://design.azion.run/components/bar-list.json
---

# Bar List

> Use BarList for a ranked top-N breakdown inside a chart card; a list of mixed rows with actions is Item rows. A ranked list of named values: each row is a tinted bar whose length is the value against the largest one, with the name inside the bar and the formatted value in a right-aligned column. It reads as a list, not a chart (no axes, no grid) so it suits top-N breakdowns inside a card, where a horizontal `chart` would spend its width on an axis gutter.

- Import: `import BarList from '@aziontech/ui/bar-list'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, Generative UI, docs pages (MDX), site pages (page JSON)
- API as JSON: [bar-list.json](bar-list.json)

## Usage

```vue
<script setup>
  import BarList from '@aziontech/ui/bar-list'
</script>

<template>
  <BarList
    aria-label="Top paths"
    :items="[
      { name: '/home', value: 843 },
      { name: '/documentation', value: 384 },
      { name: '/blocks', value: 108 },
      { name: '/imprint', value: 46 },
      { name: '/cancellation', value: 3 }
    ]"
  />
</template>
```

**Docs tag and page JSON** (rule `azion-ui-content-channels`). The same data renders from a docs page as a tag (`DocMarkdown`, braced attribute values are JSON) and from the site's page JSON as the `BarList` scene a band draws by name (a `console-showcase-section` with `variant: "diagram"` in its `scene` slot):

```mdx
<BarList aria-label="Top paths" items={[{ "name": "/home", "value": 843 }]} />
```

```json
{ "component": "BarList", "props": { "items": [{ "name": "/home", "value": 843 }] } }
```

The function props (`formatValue`) and the events stay Vue.

## When to use

- Top-N breakdowns inside a card: top paths, top countries, top user agents, top rules triggered.
- A ranking where the name matters as much as the size, and names are long enough to need the bar's full width.
- Rows that lead somewhere: a filtered view of that path or country, via `href` or `item-click`.

## When not to use

- Several series per category, or values over time: use `chart`.
- A share of a whole where the parts sum to 100%: use `donut-chart`.
- One value against a limit (quota, usage): use `progress`.

## Do

- Keep it to about ten rows; fold the tail into an "Other" row in the data rather than scrolling.
- Leave `sort` on `descending` for rankings; use `none` only when the order itself carries meaning (pipeline steps, weekdays).
- Pass the same `formatValue` as the chart beside it so a number reads the same in both.
- Give interactive rows a destination the user expects (a filtered view of that item) not a detail drawer of the whole list.

## Related

- [chart](chart.md): horizontal bars with an axis, for comparing several series per category.
- [donut-chart](donut-chart.md): the share view of the same breakdown when the parts sum to a whole.
- [chart-card](chart-card.md): the box a BarList sits in on a dashboard.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `BarListItem[]` | `[]` | Rows to rank; each item is `{ id?: string; name: string; value: number; href?: string }`. An item with a safe `href` renders as a link; a rejected one (`javascript:`) counts as no `href`. |
| `sort` | `'descending' \| 'ascending' \| 'none'` | `'descending'` | Row order; `none` keeps the order of `items`. |
| `color` | `ChartColor` | `1` | Hue of the bars: a categorical slot (1–8), `other`, or a status. The fill is that hue tinted over the surface. |
| `clickable` | `boolean` | `false` | Renders rows without an `href` as buttons that emit `item-click`. |
| `formatValue` | `(value: number) => string` | `formatCompact` | Formats the value column. |
| `loading` | `boolean` | `false` | Renders Skeleton rows in place of the list. |
| `refetching` | `boolean` | `false` | Holds the previous rows while new data loads; only the bars dim, so names and values keep full contrast, as in `chart`. |
| `error` | `string` | `''` | Error message; when set, the failed placeholder (danger label, message, Try again) replaces the rows. |
| `emptyTitle` | `string` | `''` | Title of the empty state shown when `items` is empty. Empty uses the locale catalog (`No data available`). |
| `emptyDescription` | `string` | `''` | Supporting line under the empty title: why the list is empty, or what to do next. |
| `ariaLabel` | `string` | `''` | Accessible name of the list. |

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `item-click` | `(event: MouseEvent, item: BarListItem)` | A row activated — a clickable row, or a link row (the link still navigates). `item` is the consumer's own item object. |
| `retry` | `(event: MouseEvent)` | The Try again button of the failed placeholder was pressed. The button shows only while `error` is set and the consumer listens to this event; refetch here. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `empty` | — | Replaces the label card of the empty placeholder shown when `items` is empty. |
| `empty-actions` | — | Actions on the label card of the empty placeholder, such as Clear filters. |
| `error` | — | Replaces the label card of the failed placeholder shown while `error` is set. |

## States

- Load states of the chart family: every state keeps the component's box, so nothing moves when data lands or fails. `loading` draws a Skeleton of the content. Empty draws a gray placeholder in the shape of the list (ranked gray bars, the height of the five loading rows) (`--chart-series-other` at 40% opacity, decorative and hidden from assistive tech) under a label card: `emptyTitle`, the optional `emptyDescription` and the `empty-actions`. A failed load (`error`, `data-error`) is never shown as empty: the same placeholder carries a danger label (`barList.errorTitle`) with the `error` message under it in a `role="alert"` region, and a secondary Try again button when the consumer listens to `retry`. The `empty` and `error` slots replace the label card; the placeholder stays. Not enough data: one row still reads as a ranking of one, so there is no separate not-enough-data state. No match: a filter or search that matches nothing is the empty state with its own copy (a no-match `emptyTitle` such as No requests match these filters, and a Clear filters action in `empty-actions`).
- Visual states: `default`, `hover` and `focus-visible` (interactive rows only), `loading` (Skeleton rows), `refetching` (previous rows held, the bars at 60% opacity; names and values stay at full contrast, because text at 60% opacity misses WCAG 2.1 AA), `error` (failed placeholder), `empty` (gray placeholder). Precedence: loading, then error, then empty.
- `data-loading` mirrors `loading`; `data-refetching` mirrors `refetching`; `data-error` is set while an error shows
- `data-interactive` on a row that is a link or a button
- Bar width: `value / max`, at least 2% when the value is above zero, 0 when it is zero

- Its root carries `data-plain-ground`: it is content that must sit on a plain ground, so a `Texture` beside it hides itself, and the texture-backdrop check blocks placing it on a textured band (a texture is a backdrop for text only).

## Accessibility

- The root is an `<ol>` named by `ariaLabel`; each row is an `<li>` whose text reads "name, value" in order. The bar is decorative.
- A link row is a native `<a>`; a clickable row is a native `<button>`; a static row is neither, and is not focusable.
- Keyboard map: Tab moves between interactive rows; Enter activates (Space too on buttons).
- `aria-busy` on the root while `loading` or `refetching`.
- Name and value text clear 4.5:1 on the tinted fill and on the bare surface in both themes.
- The bar is underlined by a 2px rule in the full hue along its bottom edge (a solid mark, APCA Lc 30 or more on the surface in both themes), so the length reads in dark, where the tint alone stays under the mark target, and the rule never crosses the row label the way an inline-end cap did on short bars. The name and the value are `dir="auto"`, so a path or a number keeps its own order in right-to-left.
- Interactive rows are 32px tall and full width; a transparent hit area (`before:` pseudo-element, 4px above and below, 6px on a coarse pointer) makes the pointer target 40px, 44px on a coarse pointer, without changing the look.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use to rank a few named values, here five paths by requests. Each bar runs against the largest value, so /home fills the row.

File: `examples/bar-list/default.vue`

### States

#### Loading

Use `loading` while the first data loads: skeleton rows of falling length hold the place of the list.

File: `examples/bar-list/loading.vue`

#### Empty

Shown when there are no items for the range: gray ranked bars hold the list's height under a neutral label.

File: `examples/bar-list/empty.vue`

#### Error

Use `error` for the message of a failed load: the same gray bars carry a danger label with the cause, and Try again shows because the page listens to `retry`. A failed load is never drawn as an empty list.

File: `examples/bar-list/error.vue`

#### Refetching

Use `refetching` while a new range loads over rows already on screen: the previous rows hold and only the bars dim, so names and values keep their full contrast, and the list is marked busy for assistive tech.

File: `examples/bar-list/refetching.vue`

### Behavior

#### With links

Use when each row leads somewhere: items carry an `href`, so each row is a link to that path filtered in analytics.

File: `examples/bar-list/with-links.vue`

#### Interactive

Use `clickable` when a row acts on the page instead of leading away: rows render as buttons that emit `item-click` with the event and the item.

File: `examples/bar-list/interactive.vue`

### Compositions

#### Markdown

Use in a docs page, here with the same five paths: `DocMarkdown` turns a `<BarList items={[…]} />` tag into a real `BarList`. The attribute values are JSON, so a docs author copies them from the props or a page entry and never imports the component.

File: `examples/bar-list/markdown.vue`

#### Page JSON

Use in the marketing site's page JSON, here with the same five paths: `BarList` is a scene, so a band places it by name in its `scene` slot (here `console-showcase-section` with `variant: "diagram"`) and `SitePage` renders the entry with no code.

File: `examples/bar-list/page-entry.vue`
