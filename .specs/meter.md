---
name: meter
category: chart
structure: monolithic
status: implemented
stability: preview
spec_version: 2
template: 2
checksum: a7bcdaae072c213bb9f5d2cf4de66f5b1db83c6186a3753568cba774e36d2cdd
created: 2026-12-07
last_updated: 2026-12-22
---

# Meter — Component Spec

## Purpose

Use Meter for one reading inside a known range: storage used against a limit, a plan's usage against what it includes, a goal against its target. It never finishes and can go past its limit. The progress of a task is a Progress, and a reading shown as a dial in a chart card is a GaugeChart.

## When to use

- A quota or limit: storage, requests, data transfer, tokens, database size.
- A goal against its target, coloured by how close it is.
- A reading in a table cell or a list row, where a dial is too big.

## When NOT to use

- The progress of a task that ends (an upload, a build): use `progress`.
- A reading that leads a dashboard card, with loading, empty and error states: use `gauge-chart`.
- Shares of a whole across several rows: use `bar-list`.

## Related

- `progress`: the state of work toward completion, announced as a progress bar.
- `gauge-chart`: the same reading and bands drawn as a dial in the chart family.
- `bar-list`: ranked shares of a total.

## Best practices

- Pass the reading and the limit on the same scale (`:value="7.2e9" :max="10e9"`) and format both with `formatValue`; don't convert to a percentage yourself.
- Give it a `label` when it stands alone. In a table cell, leave the label out and pass `aria-label`; the column header names the reading for sighted users.
- Use `thresholds` for the warning and danger bands, with a `label` on each band, so the colour and the spoken text agree.
- A value past `max` is real data: the fill stops at the end of the track and the text keeps the real number.

## Usage

```vue
<script setup>
  import Meter from '@aziontech/ui/meter'
</script>

<template>
  <Meter
    label="Storage used"
    :value="7.2"
    :max="10"
  />
</template>
```

## Props

| Prop          | Type                             | Default         | Required | JSDoc                                                                                                    |
| ------------- | -------------------------------- | --------------- | -------- | -------------------------------------------------------------------------------------------------------- |
| `value`       | `number`                         | `0`             | false    | The reading, on the scale of `min` to `max`. A value past `max` fills the track and keeps its real text. |
| `min`         | `number`                         | `0`             | false    | Start of the range.                                                                                      |
| `max`         | `number`                         | `100`           | false    | End of the range: the limit, quota or target.                                                            |
| `label`       | `string`                         | `''`            | false    | Visible name of the reading, shown above the bar with the value; it also names the meter.                |
| `description` | `string`                         | `''`            | false    | Supporting line under the bar: what the limit is, or what happens when it is reached.                    |
| `thresholds`  | `ChartThreshold[]`               | `[]`            | false    | Bands from low to high; the fill takes the color of the band the value falls in.                         |
| `formatValue` | `(value: number) => string`      | `formatCompact` | false    | Formats the reading and the limit, for example as bytes.                                                 |
| `size`        | `'small' \| 'medium' \| 'large'` | `'medium'`      | false    | Bar height: 4, 8 or 12 pixels.                                                                           |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`, `over` (the reading is past `max`).
- `data-size` mirrors the `size` prop: `small` | `medium` | `large`, on the root and the track.
- `data-severity` is the severity of the band the reading falls in (`neutral` | `info` | `success` | `warning` | `danger`), absent below the first band.
- `data-over` is present while the reading is past `max`; the value text turns to the danger text colour.

## Motion & Animations

| Trigger | Animation / Transition                                        | Token | Reduced-motion fallback |
| ------- | ------------------------------------------------------------- | ----- | ----------------------- |
| _none_  | The fill does not animate: a reading is not work in progress. | —     | —                       |

## Tokens

| Region             | Token (TOKENS.md)                                                     |
| ------------------ | --------------------------------------------------------------------- |
| fill               | `var(--chart-series-1)`                                               |
| fill (band)        | the band's chart status token (`thresholdToken`, as in `gauge-chart`) |
| track              | `var(--bg-placeholder)`                                               |
| label              | `var(--text-default)`                                                 |
| value, description | `var(--text-muted)`; past the limit `var(--text-danger)`              |
| shape              | `var(--shape-flat)`                                                   |

## Theme gaps

| Figma variable             | Temporary primitive     | Follow-up                                                                 |
| -------------------------- | ----------------------- | ------------------------------------------------------------------------- |
| `--bg-placeholder` (track) | `var(--bg-placeholder)` | `TODO: document --bg-placeholder in contributing/docs/TOKENS.md § Colors` |

## Accessibility (WCAG 2.1 AA)

- Non-interactive: the meter is not focusable and takes no keyboard input.
- ARIA: the track has `role="meter"` with `aria-valuemin`, `aria-valuemax`, `aria-valuenow` (clamped to the range) and `aria-valuetext` ("7.2 GB of 10 GB", plus the band label when one applies), so the real value past the limit is still read.
- Name: the visible `label` names it through `aria-labelledby`; with no label it takes the consumer's `aria-label` or `aria-labelledby`, and with neither the locale name (`meter.label`).
- The visible value text is `aria-hidden`, so the reading is not announced twice; `description` is linked with `aria-describedby`.
- Contrast ≥3:1 between the fill and the track; the colour is never the only signal, since the band label is in the spoken text and the value is in the visible text.

## Internationalization

- Strings from the locale catalog: `meter.label` (the fallback name), `meter.valueOf` ("{value} of {max}") and `meter.valueWithStatus`, in en, pt-BR and es.
- The default `formatValue` formats numbers in the active locale; a custom `formatValue` owns its own locale.

## Right-to-left

- The fill grows from the inline start (`start-0`), so it starts at the right under `dir="rtl"`; the label and value swap sides with the flex row.
- The value is a `bdi`, so `7.2 GB of 10 GB` keeps its order in a right-to-left page.

## Responsive

- The meter fills the width of its container and the label truncates before the value wraps, so it fits a table cell at 390 px.

## Performance

- No chart runtime, no observers and no animation; it imports only the chart `lib` helpers shared with `gauge-chart`.

## Examples

- Default
- Warning: a quota at 81% under bands from 75% warning and 90% danger.
- Danger: a quota at 96% under the same bands.
- Sizes: composite story rendering `small`, `medium`, `large`.
- OverLimit: a reading past its limit (the state story for `data-over`).
- In table: a small meter named by `aria-label` in each row of a bucket list. Justified because the table cell without a visible label is one of the two main uses and changes how the meter is named.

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
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
