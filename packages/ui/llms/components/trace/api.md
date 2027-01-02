# Trace API

> The sections of [Trace](../trace.md) this page holds in full: props, events and slots.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `spans` | `TraceSpan[]` | `[]` | Spans of the trace, each `{ id, parentId?, name, service?, icon?, start, duration, status?, message?, attributes? }` in milliseconds. |
| `ariaLabel` | `string` | `''` | Accessible name of the waterfall. Empty uses the locale catalog. |
| `bordered` | `boolean` | `true` | Draws the outer border and radius. Off for a trace inside a card or panel that has its own. |
| `loading` | `boolean` | `false` | Shows placeholder rows while the spans load; search and selection wait. |
| `error` | `string` | `''` | Message of a load that failed. When set, a danger state with this message replaces the spans, never the empty state. |
| `zoomable` | `boolean` | `false` | Shows a minimap under the axis to zoom the waterfall into a window of the run. Supports v-model:range. |
| `highlightSlowest` | `boolean` | `false` | Flags the span that took longest, other than the root, in its row and its details. |
| `highlightCriticalPath` | `boolean` | `false` | Draws the critical path of the run under the bars and flags the spans on it in their rows and details. |

Two-way values (`v-model:selectedKey`, `v-model:range`, `v-model:view`) are in [v-model](../trace.md#v-model).

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `retry` | `(event: MouseEvent)` |  |
