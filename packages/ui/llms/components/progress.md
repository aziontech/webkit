---
title: Progress
description: "Use Progress when the work has a measurable amount (value/max), or for a long task with no layout to reserve (indeterminate)."
import: "@aziontech/ui/progress"
structure: monolithic
stability: ga
url: https://design.azion.run/components/progress
md_url: https://design.azion.run/components/progress.md
json_url: https://design.azion.run/components/progress.json
---

# Progress

> Use Progress when the work has a measurable amount (value/max), or for a long task with no layout to reserve (indeterminate). A region with a known shape loads with Skeleton, an inline busy mark is a Spinner, and a background file transfer is an UploadProgress. Communicates the progress of an ongoing task as a horizontal bar. Use it for a determinate value within a range (`value` / `max`) or, when progress can't be measured, as an indeterminate loading indicator. Unlike `skeleton` (placeholder geometry) or `status-indicator` (discrete state), it expresses a continuous quantity.

- Import: `import Progress from '@aziontech/ui/progress'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, Generative UI
- API as JSON: [progress.json](progress.json)

## Usage

```vue
<script setup>
  import Progress from '@aziontech/ui/progress'
</script>

<template>
  <Progress :value="60" />
</template>
```

## When to use

- A task with measurable progress: an upload, a build, a multi-step import.
- A bar-shaped busy indicator at the top of a region when progress can't be measured (`indeterminate`).

## When not to use

- A placeholder for content that is still loading: use `skeleton`.
- A busy state inside a button or another compact control: use `spinner` (or the control's own `loading` prop).
- A discrete state with no quantity, such as Active or Failed: use `status-indicator`.

## Do

- Pass `value` on the scale of `max`, for example `:value="3" :max="5"` for steps. Don't convert it to a percentage yourself.
- Switch to `indeterminate` when progress is unknown. `value` is then ignored and `aria-valuenow` is dropped.
- There is no label prop. Give the bar an accessible name with an `aria-label` or `aria-labelledby` attribute, and show the percentage in text next to it if users need the number.
- Set `severity` when the bar reports a status that is good or bad, such as a goal that is on track (`success`), at risk (`warning`) or off track (`danger`), so the fill agrees with the status tag next to it. Without it the fill is the brand orange, which is not a status colour.
- The default is the `medium` bar with `flat` corners. Set `size="small"` for a thin inline strip (table rows, upload rows, the top of a region) and `size="tiny"` for a 4px hairline beside a status line (the `ResponseLoading` bar); use `variant="rounded"` and a larger `size` only when the bar stands alone.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `shape` is now `variant`.
- `kind` is now `variant`.

## Related

- [skeleton](skeleton.md): reserves the layout of loading content instead of showing task progress.
- [spinner](spinner.md): compact, always-indeterminate busy glyph.
- [status-indicator](status-indicator.md): labelled dot for a settled or transitional state.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `number` | `0` | Current progress, relative to `max`. |
| `max` | `number` | `100` | Upper bound; percentage = `value / max * 100`. |
| `variant` | ``ProgressVariant` (`'rounded' \| 'flat'`)` | `'flat'` | Track and fill corner-radius variant. |
| `size` | `'tiny' \| 'small' \| 'medium' \| 'large'` | `'medium'` | Bar height token. |
| `indeterminate` | `boolean` | `false` | Loading state; animates a sliding segment and ignores `value`. |
| `severity` | ``ProgressSeverity` (`'neutral' \| 'info' \| 'success' \| 'warning' \| 'danger'`)` |  | Status colour of the fill; unset keeps the brand fill. The values are the shared `Severity` scale. |

## States

- Visual states: `default`, `indeterminate`
- Not applicable: `disabled`, `readonly`, `invalid`, `empty` and `error`. The bar takes no input, holds no value to validate and has no data to be empty; `indeterminate` is its loading state, and a failed task is the owner's to show (a `severity="danger"` fill beside an error message).
- `data-variant` mirrors `variant`: `rounded` | `flat`.
- `data-size` mirrors the `size` prop: `tiny` | `small` | `medium` | `large`
- `data-indeterminate` is present while `indeterminate` is `true`
- `data-severity` mirrors the `severity` prop when it is set (`neutral` | `info` | `success` | `warning` | `danger`), on the root and the fill. It also colours the sweeping segments while `indeterminate`.

## Accessibility

- Non-interactive: the bar is not focusable and takes no keyboard input.
- Name: the bar takes `aria-label` or `aria-labelledby` from the consumer; with neither it is named by the locale catalog (`progress.label`, "Progress"), so a bare bar never fails `aria-progressbar-name`.
- ARIA: root uses `role="progressbar"`. Determinate sets `aria-valuemin="0"`, `aria-valuemax="<max>"`, `aria-valuenow="<value>"`, with the value clamped to 0 through `max` like the fill (a `max` of 0 reads and draws as empty); indeterminate omits `aria-valuenow` and sets `aria-busy="true"`.

## Right-to-left

- Layout: the fill grows from the inline start. The full-width fill slides with `translate-x`, and under `dir="rtl"` the `rtl:` variant negates the offset, so it fills from the right.
- Indeterminate: the two sweeping segments animate `inset-inline-start` / `inset-inline-end`, so they sweep from the inline start on either direction.

## Responsive

- Container queries: none; the bar is `w-full` of its container.
- Narrow: the width follows the container; the height is fixed per `size` (`tiny` 4 px, `small` 8 px, `medium` 12 px, `large` 16 px) and does not change with the viewport.
- Touch: nothing interactive, so there is no touch target.
- Reflow: at 320 px and 200 % zoom the bar shrinks with its container and causes no horizontal scroll.

## Internationalization

| Key | English source | Override prop |
| --- | --- | --- |
| `progress.label` | `Progress` | `aria-label` or `aria-labelledby` attr |

- The default name is `progress.label`, used only when the consumer passes neither `aria-label` nor `aria-labelledby`; the consumer's own name is its own text, in its own language.
- Formatting: none. The bar draws no number; an app that shows the percentage formats it with `Intl.NumberFormat` beside the bar, and the bar's `aria-valuenow` and `aria-valuemax` stay plain numbers.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

A determinate bar at 60% in the default `flat` variant, with square corners. Use it for a task whose share done is known, such as an upload, inside a table, a card or a panel.

File: `examples/progress/default.vue`

#### Rounded

`variant="rounded"` rounds the track and the fill. Use it, with a larger `size`, only when the bar stands alone; keep the default `flat` inside a row or a card. The two variants differ only in corner radius.

File: `examples/progress/rounded.vue`

### Severities

#### Neutral

`severity="neutral"` for a measure that is neither good nor bad, such as storage used. Without a severity the fill is the brand orange, which is not a status colour.

File: `examples/progress/neutral.vue`

#### Info

`severity="info"` for a task the person only needs to know about, such as a migration running in the background.

File: `examples/progress/info.vue`

#### Success

`severity="success"` for a goal that is on track, so the fill agrees with the status tag next to it.

File: `examples/progress/success.vue`

#### Warning

`severity="warning"` for a goal or a quota that is at risk.

File: `examples/progress/warning.vue`

#### Danger

`severity="danger"` for a goal that is off track or a quota that is nearly used up.

File: `examples/progress/danger.vue`

### Sizes

#### Sizes

The four bar heights stacked: `tiny`, `small`, `medium` (the default) and `large`. Use `tiny` for a 4px hairline beside a status line, `small` for a thin inline strip in a table row, an upload row or the top of a region, and `large` only for a bar that stands alone.

File: `examples/progress/sizes.vue`

### States

#### Indeterminate

Use `indeterminate` when progress cannot be measured: it animates a sliding segment and ignores `value`.

File: `examples/progress/indeterminate.vue`

### Behavior

#### Simulation

Shows how the bar follows a changing `value`: click **Next** to raise it by 20% each step, and the reset icon button returns it to 0%. The fill slides to each new value, and jumps to it when the person prefers reduced motion.

File: `examples/progress/simulation.vue`
