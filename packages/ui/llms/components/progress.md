# Progress

> Use Progress when the work has a measurable amount (value/max), or for a long task with no layout to reserve (indeterminate). A region with a known shape loads with Skeleton, an inline busy mark is a Spinner, and a background file transfer is an UploadProgress. Communicates the progress of an ongoing task as a horizontal bar. Use it for a determinate value within a range (`value` / `max`) or, when progress can't be measured, as an indeterminate loading indicator. Unlike `skeleton` (placeholder geometry) or `status-indicator` (discrete state), it expresses a continuous quantity.

- Import: `import Progress from '@aziontech/ui/progress'`
- Category: feedback · Surface: app · Structure: monolithic
- API as JSON: [progress.json](progress.json)

## When to use

- A task with measurable progress: an upload, a build, a multi-step import.
- A bar-shaped busy indicator at the top of a region when progress can't be measured (`indeterminate`).

## Do

- Pass `value` on the scale of `max`, for example `:value="3" :max="5"` for steps. Don't convert it to a percentage yourself.
- Switch to `indeterminate` when progress is unknown. `value` is then ignored and `aria-valuenow` is dropped.
- There is no label prop. Give the bar an accessible name with an `aria-label` or `aria-labelledby` attribute, and show the percentage in text next to it if users need the number.
- Set `severity` when the bar reports a status that is good or bad, such as a goal that is on track (`success`), at risk (`warning`) or off track (`danger`), so the fill agrees with the status tag next to it. Without it the fill is the brand orange, which is not a status colour.
- The default is the `medium` bar with `flat` corners. Set `size="small"` for a thin inline strip (table rows, upload rows, the top of a region); use `variant="rounded"` and a larger `size` only when the bar stands alone.

## Don’t

- A placeholder for content that is still loading: use `skeleton`.
- A busy state inside a button or another compact control: use `spinner` (or the control's own `loading` prop).
- A discrete state with no quantity, such as Active or Failed: use `status-indicator`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [skeleton](skeleton.md): reserves the layout of loading content instead of showing task progress.
- [spinner](spinner.md): compact, always-indeterminate busy glyph.
- [status-indicator](status-indicator.md): labelled dot for a settled or transitional state.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `value` | `number` | `0` | false | Current progress, relative to `max`. |
| `max` | `number` | `100` | false | Upper bound; percentage = `value / max * 100`. |
| `variant` | ``ProgressVariant` (`'rounded' \| 'flat'`)` | `'flat'` | false | Track and fill corner-radius variant. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | false | Bar height token. |
| `indeterminate` | `boolean` | `false` | false | Loading state; animates a sliding segment and ignores `value`. |
| `severity` | ``ProgressSeverity` (`'neutral' \| 'info' \| 'success' \| 'warning' \| 'danger'`)` | `—` | false | Status colour of the fill; unset keeps the brand fill. The values are the shared `Severity` scale. |

## States

- Visual states: `default`, `indeterminate`
- `data-variant` mirrors `variant`: `rounded` | `flat`.
- `data-size` mirrors the `size` prop: `small` | `medium` | `large`
- `data-indeterminate` is present while `indeterminate` is `true`
- `data-severity` mirrors the `severity` prop when it is set (`neutral` | `info` | `success` | `warning` | `danger`), on the root and the fill.

## Accessibility

- Non-interactive: the bar is not focusable and takes no keyboard input.
- Name: the bar takes `aria-label` or `aria-labelledby` from the consumer; with neither it is named by the locale catalog (`progress.label`, "Progress"), so a bare bar never fails `aria-progressbar-name`.
- ARIA: root uses `role="progressbar"`. Determinate sets `aria-valuemin="0"`, `aria-valuemax="<max>"`, `aria-valuenow="<value>"`; indeterminate omits `aria-valuenow` and sets `aria-busy="true"`.
- Contrast ≥3:1 between the fill (`var(--primary)`) and the track (`var(--bg-placeholder)`). The track is an alpha overlay, not an opaque surface, so it keeps that contrast on any background the bar is placed over (canvas, surface, raised, overlay).
- `motion-reduce:transition-none` on the determinate fill slide and `motion-reduce:animate-none` on the indeterminate animation (under reduced motion it holds a still segment over the middle third of the track, never a full bar, so an unfinished task never reads as done).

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

The three bar heights stacked: `small`, `medium` (the default) and `large`. Use `small` for a thin inline strip in a table row, an upload row or the top of a region, and `large` only for a bar that stands alone.

File: `examples/progress/sizes.vue`

### States

#### Indeterminate

Use `indeterminate` when progress cannot be measured: it animates a sliding segment and ignores `value`.

File: `examples/progress/indeterminate.vue`

### Behavior

#### Simulation

Shows how the bar follows a changing `value`: click **Next** to raise it by 20% each step, and the reset icon button returns it to 0%. The determinate fill updates immediately on each change; determinate progress is not animated, because motion is reserved for the indeterminate loading state.

File: `examples/progress/simulation.vue`
