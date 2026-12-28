---
name: stats
category: marketing
structure: monolithic
status: implemented
spec_version: 7
checksum: 4c9fe5ec2bd545cb6d19a047086efd5cbab4d36314c63720d6fab5063fdff816
created: 2026-09-22
last_updated: 2026-12-28
---

# Stats — Component Spec

## Purpose

A band of headline figures (throughput, uptime, data centers) set in the display face at big-number scale, each in its own cell of a hairline `card-grid` with a short caption underneath. It is the proof band of a marketing page: the one place a page states its numbers, between a `module-header` and the section body.

## When to use

- Use Stats inside another band or a hand-built SFC; for product KPIs use StatTile.
- Rendering page JSON, or you need a whole band with no custom content: the section (`stats-section`). Building an SFC by hand, needing slots, or nesting inside another band: the primitive (`stats`).
- To state a handful of measured facts (2–6) as the proof band of a marketing or landing page.
- Whenever the figure itself is the message and the caption only names what was measured.
- Under a `module-header`, as the opening evidence of a section.

## When NOT to use

- For a single monetary amount: use `currency-amount`, which owns the amount ladder and its symbol placement.
- For a plan's headline price inside a pricing card: use `pricing-card`.
- For tabular or comparable figures a reader will scan row by row: use `table`.
- For a label-and-value pair at body scale inside a card or list: use `item`.

## Related

- `module-header`: the framed section header this band usually sits under.
- `card-grid`: the hairline grid the cells sit in; its `gap-px` seams are the rules between them.
- `currency-amount`: a monetary amount at three reading distances, with symbol handling.
- `pricing-card`: a plan card, where the headline figure is a price.

## Best practices

- The band draws no frame of its own: the rule and the corner marks belong to the `module` or `registration-frame` that the page assembles it into, so a band placed in a framed column never lands a second hairline on the column's own.

- Keep the band to 2–6 figures: it reads as a row, and past six the cells stop being scannable.
- Put the unit in `suffix` and the qualifier in `prefix`, so the figure itself stays the largest, highest-contrast thing in the cell.
- Write a unit in its own case (`ms`, `Tbps`, `GB`): a suffix with a letter is set in the text face (`text-big-number-unit`) at the size the figure sets, because the display face draws lowercase as capitals and `MS` or `TBPS` means another unit. A symbol suffix (`+`, `%`) stays in the display face.
- Keep `label` to a few words: it is set at overline scale and is a caption, not a sentence.
- Round the figures. A band is a claim, not a readout; `99.99%` belongs here, `99.9873%` does not.
- Leave `size` at `medium` unless the band is the page's hero statement (`large`) or sits inside a denser section (`small`).
- A figure never wraps. Each cell is a size container, and the big-number role sets the figure at the smaller of its `size` step and the width that fits the band's longest figure on one line: the band writes the glyph count of its longest figure (prefix, value and suffix) into `--text-big-number-characters` and the width of the gaps between those parts into `--text-big-number-inset`, so every figure in the band is set at the same size and sits on the same line. A long figure in a narrow column shrinks the whole band rather than breaking.

## Usage

```vue
<script setup>
  import Stats from '@aziontech/ui/stats'
</script>

<template>
  <Stats
    :items="[
      { value: '120', suffix: '+', label: 'Data centers' },
      { value: '99.99', suffix: '%', label: 'Availability' },
      { prefix: '<', value: '15', suffix: 'ms', label: 'Median latency' },
      { value: '4.5', suffix: 'Tbps', label: 'Network capacity' }
    ]"
  />
</template>
```

**Docs tag and page JSON** (rule `azion-ui-content-channels`). The same data renders from a docs page as the `<Stats>` tag `DocMarkdown` mounts (braced attribute values are JSON). The site places it through `stats-section`.

## Props

| Prop    | Type                             | Default    | Required | JSDoc                                                                                                                                                                                                      |
| ------- | -------------------------------- | ---------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `items` | `StatsItem[]`                    | `[]`       | false    | The figures rendered as cells, in order; each item is `{ value, label, prefix?, suffix? }` where `value` is the figure, `label` its caption, and `prefix` / `suffix` the qualifier and unit set beside it. |
| `size`  | `'small' \| 'medium' \| 'large'` | `'medium'` | false    | Size token; picks the big-number scale the figures are set at.                                                                                                                                             |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`
- `data-size` mirrors the `size` prop and drives the figure's type scale
- Empty: when `items` is empty the band renders no cells and draws no frame: a marketing proof band with nothing to prove is absent from the page, not an `empty-state`

## Motion & Animations

_none_

## Tokens

| Region                      | Token (TOKENS.md)              |
| --------------------------- | ------------------------------ |
| typography (figure, small)  | `.text-big-number-sm`          |
| typography (figure, medium) | `.text-big-number-md`          |
| typography (figure, large)  | `.text-big-number-lg`          |
| typography (word unit)      | `.text-big-number-unit`        |
| typography (caption)        | `.text-overline-sm`            |
| figure fit (glyph count)    | `--text-big-number-characters` |
| figure fit (gap width)      | `--text-big-number-inset`      |
| figure text                 | `var(--text-default)`          |
| prefix accent               | `var(--primary)`               |
| suffix text                 | `var(--text-muted)`            |
| caption text                | `var(--text-muted)`            |
| cell rules and marks        | `var(--border-default)`        |
| spacing (cell padding)      | `var(--spacing-xl)`            |
| spacing (figure to caption) | `var(--spacing-sm)`            |
| spacing (figure parts)      | `var(--spacing-2xs)`           |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Visible focus: not applicable: the band is static copy and holds no interactive control.
- Keyboard map: none of its own; the band contains no focusable element and is skipped by `Tab`.
- ARIA: each cell is a `<figure>` whose `<figcaption>` carries the caption, so the figure and what it measures are one unit for a screen reader; `prefix` and `suffix` are plain spans inside the figure's text, so the announced value is the whole expression.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): the figure is `var(--text-default)` on the canvas. The prefix is the logo orange `var(--primary)`: AA in dark and an accepted exception in light. The caption is `var(--text-muted)` on the canvas, a pair the theme contrast test holds at AA for normal text in both themes.
- `motion-reduce:transition-none motion-reduce:transform-none`, not applicable, the component is static.
- Touch target: not applicable, no interactive target.
- Right-to-left: the figure (prefix, value, suffix) is a left-to-right token in every locale, so it sits in an isolated `dir="ltr"` run: `< 15 ms` keeps its order and its `<` is never mirrored into `>`, which would invert the claim. The figure still starts on the page's start side, and the caption follows the page direction.
- Reflow: a figure never breaks across lines; its prefix, value and suffix stay on one line, and the figure shrinks to fit its cell instead (see Best practices), so there is no horizontal scroll at 320 px or at 200% zoom.

## Examples

- Default
- Sizes: one comparison file rendering every `size` value one under the other
- Markdown: the figures as a `<Stats items={[…]} />` tag rendered by `DocMarkdown` inside `DocProse`. Justified: the docs channel.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
