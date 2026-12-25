---
title: Tracker
description: "Use Tracker for the history of a state across periods (an uptime strip); the current state of one resource is a StatusIndicator."
import: "@aziontech/ui/tracker"
structure: monolithic
stability: ga
url: https://design.azion.run/components/tracker
md_url: https://design.azion.run/components/tracker.md
json_url: https://design.azion.run/components/tracker.json
---

# Tracker

> Use Tracker for the history of a state across periods (an uptime strip); the current state of one resource is a StatusIndicator. A status strip: one block per period (a day, an hour, a deployment) colored by its severity, with a readout of the period's label on hover or keyboard focus. It shows the history of a state at a glance (uptime, health checks, build results), where a `chart` would plot a measure.

- Import: `import Tracker from '@aziontech/ui/tracker'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [tracker.json](tracker.json)

## Usage

```vue
<script setup>
  import Tracker from '@aziontech/ui/tracker'
</script>

<template>
  <Tracker
    aria-label="Application uptime, last 7 days"
    :items="[
      { severity: 'success', label: 'Nov 4 · Operational' },
      { severity: 'success', label: 'Nov 5 · Operational' },
      { severity: 'warning', label: 'Nov 6 · Degraded performance' },
      { severity: 'success', label: 'Nov 7 · Operational' },
      { severity: 'danger', label: 'Nov 8 · Partial outage' },
      { severity: 'success', label: 'Nov 9 · Operational' },
      { label: 'Nov 10 · No data' }
    ]"
  />
</template>
```

**Three ways in**. The same data renders from a docs page as a tag (`DocMarkdown`, braced attribute values are JSON) and from the site's page JSON as the `Tracker` scene a band draws by name (a `console-showcase-section` with `variant: "diagram"` in its `scene` slot):

```mdx
<Tracker aria-label="Uptime" items={[{ "severity": "success", "label": "Nov 1 · Operational" }]} />
```

```json
{ "component": "Tracker", "props": { "items": [{ "severity": "success", "label": "Nov 1 · Operational" }] } }
```

The function props (`formatValue`) and the events stay Vue. `DocMarkdown` and the scene registry load the component as an async chunk, so neither grows unless a page uses it.

## When to use

- Uptime and availability history: ninety days of a service, a region or an origin.
- Pass/fail history: health checks, scheduled jobs, deployments.
- Any discrete sequence where each period has one state and the pattern of failures matters.

## When not to use

- A measured value over time: use `chart` or `spark-chart`.
- The current state of one thing: use `status-indicator`.
- A ranking across categories: use `bar-list`.

## Do

- Write each `label` as period plus state ("Nov 3 · Partial outage"), so the readout stands alone.
- Leave periods with no data without a severity; they render neutral rather than pretending to be healthy.
- Keep the period count fixed for a given view (90 days, 24 hours) so strips stacked in a list line up.
- Put the summary figure (99.98% uptime) beside the strip; the strip shows where, the figure shows how much.

## Related

- [status-indicator](status-indicator.md): the current state; a Tracker is that state's history.
- [spark-chart](spark-chart.md): a measured trend rather than a sequence of states.
- [chart-card](chart-card.md): the box a Tracker sits in, with the uptime figure in its header.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `TrackerItem[]` | `[]` | One block per period, oldest first; each item is `{ id?: string; severity?: ChartSemanticSeverity; label: string }`. No severity renders a neutral no-data block. |
| `loading` | `boolean` | `false` | Renders a Skeleton strip in place of the blocks. |
| `error` | `string` | `''` | Error message; when set, the strip renders it inline (`role="alert"`, danger tokens kept under forced colors) in place of the blocks. |
| `ariaLabel` | `string` | `''` | Accessible name of the strip. |

Two-way values (`v-model:activeIndex`) are in [v-model](#v-model).

### Events

| Event | Payload | Notes |
| --- | --- | --- |
| `retry` | `(event: MouseEvent)` | The Try again action of the error banner was pressed. The action shows only while `error` is set and the consumer listens to this event; refetch here. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `error` | — | Replaces the inline error banner shown in place of the blocks while `error` is set. The strip is too short for the chart family's label card, so it keeps a banner; listening to `retry` adds the family's Try again action to it. |

## v-model

| Model | Type | Default | Emits | Notes |
| --- | --- | --- | --- | --- |
| `v-model:active-index` | `number \| null` | `null` | `update:activeIndex` | Index of the active block, via `defineModel('activeIndex')`: pointer, arrows, Home / End and Escape change it, so a page can sync the strip with a sibling chart's `v-model:active-index`. Unbound, the strip keeps it itself. |

## States

- Load states: every state keeps the 32px strip, so nothing moves when data lands or fails; a failed load is a danger banner, never the empty strip. `loading` draws a Skeleton strip; empty (no items) draws the gray placeholder strip with No data. Not enough data: one period is one block, still data. No match: the strip has no filter; a page filter that matches nothing passes empty `items`, the empty state.
- Visual states: `default`, `active block` (pointer or keyboard; the others dim), `loading` (Skeleton strip), `empty` (one gray placeholder strip, the family's ghost at 40% opacity, with a No data label; announced as No data when the data empties), `error` (inline danger line, `role="alert"`, with a Try again link when the consumer listens to `retry`)
- `data-loading` mirrors `loading`
- `data-severity` on each block: `success` | `warning` | `danger` | `info` | `none`
- `data-active` on the active block; `data-dimmed` on every other block while one is active
- New `items` keep the active block (a poll that returns the same periods leaves the readout and `v-model:active-index` alone); it clears to `null` only when its index no longer exists or the item at that index has a different `id`
- `data-state="open|closed"` on the readout: `open` while a block is active; `data-moving` while it follows from one block to the next

- Its root carries `data-plain-ground`: it is content that must sit on a plain ground, so a `Texture` beside it hides itself, and the texture-backdrop check blocks placing it on a textured band (a texture is a backdrop for text only).

- Narrow strips: blocks keep at least 6px; when the strip is too narrow, consecutive periods merge into one block coloured by their worst state (danger, warning, info, success), read as `{count} periods. Worst: {label}`. Pointer and arrows move by block; `v-model:activeIndex` carries the block's worst period. An unmeasured strip (server render) draws one block per period.

## Accessibility

- The strip is one tab stop: `role="group"` named by `ariaLabel`, else by the enclosing ChartCard title (`aria-labelledby`), with `aria-roledescription="status history"`. Inside a ChartCard with a description it is also described by that description, before its own summary.
- Keyboard map: Left / Right move the active block, Home / End jump to the ends, Escape clears the active block. Escape is taken only while there is something to clear, so an idle strip leaves the key to the Dialog or Drawer around it. A reading set from the keyboard clears when focus leaves; one set by the pointer or by a synced chart stays.
- Touch: a tap on the strip makes the block under it active and keeps the readout open until a tap outside the tracker; the strip takes `touch-action: pan-y`, so a sideways drag scrubs across the blocks while a vertical drag still scrolls the page.
- The active block's `label` is announced through the page's one polite live region (`useAnnouncer`), only while this strip's own pointer or keyboard set it: a strip that follows a sibling chart's index stays silent. The visual readout is `aria-hidden`.
- Browse mode: a visually hidden list holds one entry per period label, and a visually hidden summary (`tracker.summary` / `tracker.summaryWorst`: `90 periods. Worst: Nov 8 · Partial outage`) describes the strip through `aria-describedby`, as the table twins of `chart`, `donut-chart` and `map-chart` do.
- Severity never rests on color alone: the label names the state.
- Status colors clear 3:1 against the chart surfaces in both themes.

## Right-to-left

- Icons: none.
- Keyboard: `ArrowRight`/`ArrowLeft` move the active bar later/earlier, swapped under `dir="rtl"` (`logicalArrowKey`); the oldest bar sits at the start edge.
- Pointer: the hovered bar is measured from the start edge (`rect.right - clientX` under `rtl`), and the readout is anchored with a physical `left: 0` plus the mirrored bar center.
- User data: dates in the readout are printed by `Intl` in the active locale.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

The uptime history of a service, here ninety days of an application with one degraded day, one partial outage, and a last day with no data yet. Hover a block, or focus the strip and use the arrow keys, to read its day.

File: `examples/tracker/default.vue`

### States

#### Loading

While the history loads: `loading` holds the place of the blocks with a Skeleton strip.

File: `examples/tracker/loading.vue`

#### Empty

A range with no periods: the strip renders one neutral block and is announced as No data.

File: `examples/tracker/empty.vue`

#### Error

A history that failed to load: `error` replaces the blocks with an inline danger banner at the strip’s height, announced as an alert. Try again shows because the page listens to `retry`.

File: `examples/tracker/error.vue`

### Compositions

#### Markdown

The same data in a docs page: `DocMarkdown` turns a `<Tracker items={[…]} />` tag into a real `Tracker`. The attribute values are JSON, so a docs author copies them from the props or a page entry and never imports the component.

File: `examples/tracker/markdown.vue`

#### Page JSON

The same data on a marketing page, with no code: `Tracker` is a scene, so a band places it by name in its `scene` slot (here `console-showcase-section` with `variant: "diagram"`) and `SitePage` renders the entry.

File: `examples/tracker/page-entry.vue`
