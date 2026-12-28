---
name: progress
category: feedback
structure: monolithic
status: implemented
spec_version: 10
template: 2
checksum: d01edf7371abe032a5b891f4d72bb8cb56cf369d46f0c1605355899495295e14
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=479-870
  node_id: 479:870
created: 2026-06-26
last_updated: 2026-12-28
---

# Progress — Component Spec

## Purpose

Use Progress when the work has a measurable amount (value/max), or for a long task with no layout to reserve (indeterminate). A region with a known shape loads with Skeleton, an inline busy mark is a Spinner, and a background file transfer is an UploadProgress.

Communicates the progress of an ongoing task as a horizontal bar. Use it for a
determinate value within a range (`value` / `max`) or, when progress can't be
measured, as an indeterminate loading indicator. Unlike `skeleton` (placeholder
geometry) or `status-indicator` (discrete state), it expresses a continuous
quantity.

## When to use

- A task with measurable progress: an upload, a build, a multi-step import.
- A bar-shaped busy indicator at the top of a region when progress can't be measured (`indeterminate`).

## When NOT to use

- A placeholder for content that is still loading: use `skeleton`.
- A busy state inside a button or another compact control: use `spinner` (or the control's own `loading` prop).
- A discrete state with no quantity, such as Active or Failed: use `status-indicator`.

## Related

- `skeleton`: reserves the layout of loading content instead of showing task progress.
- `spinner`: compact, always-indeterminate busy glyph.
- `status-indicator`: labelled dot for a settled or transitional state.

## Best practices

- Pass `value` on the scale of `max`, for example `:value="3" :max="5"` for steps. Don't convert it to a percentage yourself.
- Switch to `indeterminate` when progress is unknown. `value` is then ignored and `aria-valuenow` is dropped.
- There is no label prop. Give the bar an accessible name with an `aria-label` or `aria-labelledby` attribute, and show the percentage in text next to it if users need the number.
- Set `severity` when the bar reports a status that is good or bad, such as a goal that is on track (`success`), at risk (`warning`) or off track (`danger`), so the fill agrees with the status tag next to it. Without it the fill is the brand orange, which is not a status colour.
- The default is the `medium` bar with `flat` corners. Set `size="small"` for a thin inline strip (table rows, upload rows, the top of a region) and `size="tiny"` for a 4px hairline beside a status line (the `ResponseLoading` bar); use `variant="rounded"` and a larger `size` only when the bar stands alone.

## Usage

```vue
<script setup>
  import Progress from '@aziontech/ui/progress'
</script>

<template>
  <Progress :value="60" />
</template>
```

## Props

| Prop            | Type                                                                             | Default    | Required | JSDoc                                                                                              |
| --------------- | -------------------------------------------------------------------------------- | ---------- | -------- | -------------------------------------------------------------------------------------------------- |
| `value`         | `number`                                                                         | `0`        | false    | Current progress, relative to `max`.                                                               |
| `max`           | `number`                                                                         | `100`      | false    | Upper bound; percentage = `value / max * 100`.                                                     |
| `variant`       | `ProgressVariant` (`'rounded' \| 'flat'`)                                        | `'flat'`   | false    | Track and fill corner-radius variant.                                                              |
| `size`          | `'tiny' \| 'small' \| 'medium' \| 'large'`                                       | `'medium'` | false    | Bar height token.                                                                                  |
| `indeterminate` | `boolean`                                                                        | `false`    | false    | Loading state; animates a sliding segment and ignores `value`.                                     |
| `severity`      | `ProgressSeverity` (`'neutral' \| 'info' \| 'success' \| 'warning' \| 'danger'`) | —          | false    | Status colour of the fill; unset keeps the brand fill. The values are the shared `Severity` scale. |

Extension points: the root carries `data-slot="progress"` and the `data-testid` fallback `progress` (a consumer `data-testid` wins); a consumer `class` and every other attribute reach the root through `$attrs`. The typed surface is the exported `ProgressProps`, `ProgressVariant`, `ProgressSize` and `ProgressSeverity`.

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`, `indeterminate`
- Not applicable: `disabled`, `readonly`, `invalid`, `empty` and `error`. The bar takes no input, holds no value to validate and has no data to be empty; `indeterminate` is its loading state, and a failed task is the owner's to show (a `severity="danger"` fill beside an error message).
- `data-variant` mirrors `variant`: `rounded` | `flat`.
- `data-size` mirrors the `size` prop: `tiny` | `small` | `medium` | `large`
- `data-indeterminate` is present while `indeterminate` is `true`
- `data-severity` mirrors the `severity` prop when it is set (`neutral` | `info` | `success` | `warning` | `danger`), on the root and the fill. It also colours the sweeping segments while `indeterminate`.

## Motion & Animations

| Trigger                         | Animation / Transition                                                                                                                                            | Token (see `contributing/docs/TOKENS.md` § Animations)                 | Reduced-motion fallback                                                                                                                                |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `value` change (determinate)    | `transition-transform duration-moderate-02 ease-productive-entrance` (the full-width fill slides in from the start edge; no layout property animates)             | duration/curve aliases from `animate.js` (240ms · productive-entrance) | `motion-reduce:transition-none`                                                                                                                        |
| `indeterminate` (loading sweep) | `animate-progress-indeterminate` + `animate-progress-indeterminate-short` (two offset bars sweeping across the track via `inset-inline-start`/`inset-inline-end`) | semantic (2.1s · infinite)                                             | `motion-reduce:animate-none` + `motion-reduce:before:inset-x-1/3` (a still segment over the middle third of the track, so the bar never reads as done) |

## Tokens

| Region          | Token (TOKENS.md)                                                                                                     |
| --------------- | --------------------------------------------------------------------------------------------------------------------- |
| fill            | `var(--primary)`                                                                                                      |
| fill (severity) | `var(--success-mark)`, `var(--warning-mark)`, `var(--danger-mark)`, `var(--info-mark)`; `neutral` `var(--text-muted)` |
| shape (rounded) | `var(--shape-control)`                                                                                                |
| shape (flat)    | `var(--shape-flat)`                                                                                                   |
| track           | `var(--bg-placeholder)`                                                                                               |

<!-- Height is a sizing utility, not a TOKENS.md token: tiny/small/medium/large → `h-1`/`h-2`/`h-3`/`h-4`
     (4/8/12/16px from `height.js`), per TOKENS.md § Sizing. The track is `--bg-placeholder`, see TOKENS.md § Loading placeholders. -->

## Theme gaps

_None._ The track is `--bg-placeholder`, documented in `contributing/docs/TOKENS.md` § Loading placeholders.

## Accessibility (WCAG 2.2 AA)

- Non-interactive: the bar is not focusable and takes no keyboard input.
- Name: the bar takes `aria-label` or `aria-labelledby` from the consumer; with neither it is named by the locale catalog (`progress.label`, "Progress"), so a bare bar never fails `aria-progressbar-name`.
- ARIA: root uses `role="progressbar"`. Determinate sets `aria-valuemin="0"`, `aria-valuemax="<max>"`, `aria-valuenow="<value>"`, with the value clamped to 0 through `max` like the fill (a `max` of 0 reads and draws as empty); indeterminate omits `aria-valuenow` and sets `aria-busy="true"`.
- Contrast, documented pairs only (`rules/azion-ui-tokens.md` § Contrast): the track is `--bg-placeholder`, an alpha overlay that composites over any surface (`contributing/docs/TOKENS.md` § Loading placeholders). The `-mark` severity fills (`--success-mark`, `--warning-mark`, `--danger-mark`, `--info-mark`) and the neutral `--text-muted` fill measure 3.4:1 to 8.2:1 against that track on `--bg-canvas` and `--bg-surface`, light and dark, so they meet the 3:1 non-text target. The default brand fill (`--primary`, the logo orange, a solid mark) measures 2.4:1 to 2.6:1 against the track in light and 5.0:1 to 5.6:1 in dark; that light pair is under 3:1 and is not on the documented list, so never let the fill alone carry the value. The value is also exposed as `aria-valuenow` and, where it matters, as text beside the bar.
- `motion-reduce:transition-none` on the determinate fill slide and `motion-reduce:animate-none` on the indeterminate animation (under reduced motion it holds a still segment over the middle third of the track, never a full bar, so an unfinished task never reads as done).

## Internationalization

| Key              | English source | Override prop                          |
| ---------------- | -------------- | -------------------------------------- |
| `progress.label` | `Progress`     | `aria-label` or `aria-labelledby` attr |

- The default name is `progress.label`, used only when the consumer passes neither `aria-label` nor `aria-labelledby`; the consumer's own name is its own text, in its own language.
- Formatting: none. The bar draws no number; an app that shows the percentage formats it with `Intl.NumberFormat` beside the bar, and the bar's `aria-valuenow` and `aria-valuemax` stay plain numbers.

## Right-to-left

- Layout: the fill grows from the inline start. The full-width fill slides with `translate-x`, and under `dir="rtl"` the `rtl:` variant negates the offset, so it fills from the right.
- Indeterminate: the two sweeping segments animate `inset-inline-start` / `inset-inline-end`, so they sweep from the inline start on either direction.
- Icons: none.
- Keyboard: none.
- User data: none; the bar renders no user text.

## Responsive

- Container queries: none; the bar is `w-full` of its container.
- Narrow: the width follows the container; the height is fixed per `size` (`tiny` 4 px, `small` 8 px, `medium` 12 px, `large` 16 px) and does not change with the viewport.
- Touch: nothing interactive, so there is no touch target.
- Reflow: at 320 px and 200 % zoom the bar shrinks with its container and causes no horizontal scroll.

## Performance

- Bundle budget: the `progress` entry in `.size-limit.json` (the bar plus its locale string).
- Runtime budget: no runtime cost: no timer, listener or observer; `value` changes write one CSS variable, and the indeterminate sweep is a CSS animation on the compositor.
- Heavy parts: none.

## Examples

Examples in `packages/ui/examples/progress/`; `examples.json` lists them.

- Default
- Rounded: `variant="rounded"` rounds the track and the fill.
- Neutral: `severity="neutral"` for a measure that is neither good nor bad, such as storage used.
- Info: `severity="info"` for a task the person only needs to know about, such as a migration running in the background.
- Success: `severity="success"` for a goal that is on track, so the fill agrees with the status tag next to it.
- Warning: `severity="warning"` for a goal or a quota that is at risk.
- Danger: `severity="danger"` for a goal that is off track or a quota that is nearly used up.
- Sizes: one comparison file rendering `tiny`, `small`, `medium`, `large` side-by-side.
- Indeterminate: state example for the `indeterminate` prop.
- Simulation: interactive example: a button advances `value` in steps so the reviewer can see the fill slide on each `value` change. Justified because this motion (the determinate `transition-transform`) only manifests on a live value change and cannot be shown by a static frame.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
