---
title: "Status Indicator"
description: "Use StatusIndicator for the current state of one resource (Active, Failed, Deploying) in a table column or detail header: the default answer for 'status'."
import: "@aziontech/ui/status-indicator"
structure: monolithic
stability: ga
url: https://design.azion.run/components/status-indicator
md_url: https://design.azion.run/components/status-indicator.md
json_url: https://design.azion.run/components/status-indicator.json
---

# Status Indicator

> Use StatusIndicator for the current state of one resource (Active, Failed, Deploying) in a table column or detail header: the default answer for 'status'. A category or outcome word is a Tag, a number is a Badge, a level on the critical to info scale is a SeverityTag, and an HTTP code is a StatusCode. Shows the settled or transitional state of one resource as a colored dot (or a spinner while `loading`) beside a short label: Active, Failed, Paused, Deploying. It is the status column of tables and lists and the status line of a detail header, so it is static text, not a live region.

- Import: `import StatusIndicator from '@aziontech/ui/status-indicator'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, Generative UI
- API as JSON: [status-indicator.json](status-indicator.json)

## Usage

```vue
<script setup>
  import StatusIndicator from '@aziontech/ui/status-indicator'
</script>

<template>
  <StatusIndicator
    severity="success"
    label="Status"
  />
</template>
```

## When to use

- The state of a resource in a table cell, a list row or a detail header: Active, Failed, Paused.
- A transitional state such as Deploying or Propagating, with `loading`.
- A live state that lasts while you watch it, such as Streaming, Listening or Recording, with `live`: the dot pulses for as long as the state lasts.

## When not to use

- A count or a very short label attached to another element: use `badge`.
- A category or result word with an optional icon (Production, Allowed, Owner): use `tag`.
- A page or section notice with copy and actions: use `alert`.
- Measurable progress: use `progress`.

## Do

- Always pass `label`. The default is the literal `'Status'`, and the color alone does not carry the meaning.
- Map `severity` to meaning and keep it consistent across the app: `success`, `info`, `warning` and `danger` follow their tokens and `neutral` is muted.
- With `loading`, pass the bare verb (`"Deploying"`). The component appends the ellipsis character (`…`, not three periods) and swaps the dot for a spinner. A label that already ends in `…` or `...` (copy pasted from a design: `"Building..."`) is trimmed first, so it renders `Building…`, never `Building......`.
- `loading` is a wait that ends (Deploying, Building); `live` is a state you are watching (Streaming, Listening). With `live`, pass the label as is: no ellipsis is added. When both are set, `loading` wins.
- It is a non-interactive element with no role, no click and no keyboard behavior. Don't attach handlers to it. When a status change must be announced (a single deploy you are watching), announce it through a toast or a live region the page owns, not by making every indicator live.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `severity` values: `alt` → `neutral`.

## Related

- [badge](badge.md): filled count indicator, usually overlaid on an icon or avatar.
- [tag](tag.md): labelled chip for categories and results; never the state of a resource.
- [table](table.md): its `TableCellStatus` preset draws this component in a table cell, with the muted dash for an empty value.
- [spinner](spinner.md): replaces the dot while `loading` is true.
- [response-loading](response-loading.md): the pulsing dots of a reply on its way, which use the same `status-pulse` motion as `live`.
- [progress](progress.md): continuous progress instead of a discrete state.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `severity` | ``Severity` (`'neutral' \| 'info' \| 'success' \| 'warning' \| 'danger'`)` | `'success'` | Severity token driving the status dot color. `Severity` is the shared status scale, exported from this component (and from `badge` and `tag`). |
| `loading` | `boolean` | `false` | Transitional state: a spinner replaces the dot and the label gains a trailing ellipsis (`…`), so pass the bare verb; a trailing `…` or `...` already in the label is not doubled. |
| `live` | `boolean` | `false` | Live state that lasts while it is watched (Streaming, Listening): the dot pulses until it turns false. Ignored while `loading`. |
| `label` | `string` | `''` | Visible label text. Empty uses the locale catalog (`Status`). |

## States

- Visual states: `default`, `loading`, `live`
- Baseline: the label sets the indicator's baseline, so beside other text it sits on the same line with the dot and with the spinner, and the line does not grow.
- Narrow container: the indicator shrinks to its container and the label ends in an ellipsis instead of overflowing.

## Accessibility

- Keyboard map: none, the indicator is not focusable.
- ARIA: no role on the root. It is plain text (the dot is `aria-hidden`; the label carries the meaning), because a table of 1k rows would otherwise hold 1k live regions and announce every change. `aria-busy="true"` while `loading`.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Severities

#### Default

`severity="success"` (the default) with a label, for a resource that is working, such as Healthy. The severity colours the dot; the label always says the state in words.

File: `examples/status-indicator/default.vue`

#### Neutral

`severity="neutral"` for a resource that is off on purpose, such as Stopped.

File: `examples/status-indicator/neutral.vue`

#### Info

`severity="info"` for a resource that is changing but needs no action, such as Updating.

File: `examples/status-indicator/info.vue`

#### Warning

`severity="warning"` for a resource that works but needs attention, such as Degraded.

File: `examples/status-indicator/warning.vue`

#### Danger

`severity="danger"` for a resource that is down, such as Failed.

File: `examples/status-indicator/danger.vue`

### States

#### Loading

Use `loading` while a resource moves between states, such as Deploying: a spinner replaces the dot and the label appends an ellipsis, so pass the bare verb.

File: `examples/status-indicator/loading.vue`

#### Live

Use `live` for a state that lasts while it is watched, such as Streaming: the dot pulses for as long as the state lasts, with no ellipsis.

File: `examples/status-indicator/live.vue`
