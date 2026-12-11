# Status Indicator

> Use StatusIndicator for the current state of one resource (Active, Failed, Deploying) in a table column or detail header: the default answer for 'status'. A category or outcome word is a Tag, a number is a Badge, a level on the critical: info scale is a SeverityTag, and an HTTP code is a StatusCode. Shows the settled or transitional state of one resource as a colored dot (or a spinner while `loading`) beside a short label: Active, Failed, Paused, Deploying. It is the status column of tables and lists and the status line of a detail header, so it is static text, not a live region.

- Import: `import StatusIndicator from '@aziontech/ui/status-indicator'`
- Category: feedback · Surface: app · Structure: monolithic
- API as JSON: [status-indicator.json](status-indicator.json)

## When to use

- The state of a resource in a table cell, a list row or a detail header: Active, Failed, Paused.
- A transitional state such as Deploying or Propagating, with `loading`.
- A live state that lasts while you watch it, such as Streaming, Listening or Recording, with `live`: the dot pulses for as long as the state lasts.

## Do

- Always pass `label`. The default is the literal `'Status'`, and the color alone does not carry the meaning.
- Map `severity` to meaning and keep it consistent across the app: `success`, `info`, `warning` and `danger` follow their tokens and `neutral` is muted.
- With `loading`, pass the bare verb (`"Deploying"`). The component appends the ellipsis character (`…`, not three periods) and swaps the dot for a spinner. A label that already ends in `…` or `...` (copy pasted from a design: `"Building..."`) is trimmed first, so it renders `Building…`, never `Building......`.
- `loading` is a wait that ends (Deploying, Building); `live` is a state you are watching (Streaming, Listening). With `live`, pass the label as is: no ellipsis is added. When both are set, `loading` wins.
- It is a non-interactive element with no role, no click and no keyboard behavior. Don't attach handlers to it. When a status change must be announced (a single deploy you are watching), announce it through a toast or a live region the page owns, not by making every indicator live.

## Don’t

- A count or a very short label attached to another element: use `badge`.
- A category or result word with an optional icon (Production, Allowed, Owner): use `tag`.
- A page or section notice with copy and actions: use `alert`.
- Measurable progress: use `progress`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [badge](badge.md): filled count indicator, usually overlaid on an icon or avatar.
- [tag](tag.md): labelled chip for categories and results; never the state of a resource.
- [table](table.md): its `TableCellStatus` preset draws this component in a table cell, with the muted dash for an empty value.
- [spinner](spinner.md): replaces the dot while `loading` is true.
- [response-loading](response-loading.md): the pulsing dots of a reply on its way, which use the same `status-pulse` motion as `live`.
- [progress](progress.md): continuous progress instead of a discrete state.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `severity` | ``Severity` (`'neutral' \| 'info' \| 'success' \| 'warning' \| 'danger'`)` | `'success'` | false | Severity token driving the status dot color. `Severity` is the shared status scale, exported from this component (and from `badge` and `tag`). |
| `loading` | `boolean` | `false` | false | Transitional state: a spinner replaces the dot and the label gains a trailing ellipsis (`…`), so pass the bare verb; a trailing `…` or `...` already in the label is not doubled. |
| `live` | `boolean` | `false` | false | Live state that lasts while it is watched (Streaming, Listening): the dot pulses until it turns false. Ignored while `loading`. |
| `label` | `string` | `''` | false | Visible label text. Empty uses the locale catalog (`Status`). |

## States

- Visual states: `default`, `hover`, `focus-visible`, `active`, `disabled`
- Narrow container: the indicator shrinks to its container and the label ends in an ellipsis instead of overflowing.

## Accessibility

- Visible focus: `focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg-canvas)`
- Keyboard map: `Tab` focuses; `Enter`/`Space` activates; `Escape` closes overlays where applicable.
- ARIA: no role on the root. It is plain text (the dot is `aria-hidden`; the label carries the meaning), because a table of 1k rows would otherwise hold 1k live regions and announce every change. `aria-busy="true"` while `loading`. Tests: `src/test/live-regions.test.ts`.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including disabled state.
- `motion-reduce:transition-none motion-reduce:transform-none` on animated states.
- Touch target ≥40×40 px where the control is interactive.
- Forced colors: the dot opts out of forced colour adjustment and paints `CanvasText`, so it stays visible when backgrounds are forced to `Canvas`; the severity is still carried by the label text, never by the dot's colour alone. Tests: `src/test/forced-colors.test.ts`.

## Examples

### Default

```vue
<script setup>
  import StatusIndicator from '@aziontech/ui/status-indicator'
</script>

<template>
  <StatusIndicator
    severity="success"
    label="Healthy"
  />
</template>
```

### Status

```vue
<script setup>
  import StatusIndicator from '@aziontech/ui/status-indicator'
</script>

<template>
  <div class="flex flex-wrap items-center gap-(--spacing-3)">
    <StatusIndicator
      severity="success"
      label="Healthy"
    />
    <StatusIndicator
      severity="info"
      label="Updating"
    />
    <StatusIndicator
      severity="neutral"
      label="Stopped"
    />
    <StatusIndicator
      severity="warning"
      label="Degraded"
    />
    <StatusIndicator
      severity="danger"
      label="Failed"
    />
  </div>
</template>
```

### Loading

```vue
<script setup>
  import StatusIndicator from '@aziontech/ui/status-indicator'
</script>

<template>
  <StatusIndicator
    severity="success"
    label="Deploying"
    loading
  />
</template>
```
