---
title: Stats
description: "A band of headline figures (throughput, uptime, data centers) set in the display face at big-number scale, each in its own cell of a hairline `card-grid` with a short caption underneath."
import: "@aziontech/ui/stats"
structure: monolithic
stability: ga
url: https://design.azion.run/components/stats
md_url: https://design.azion.run/components/stats.md
json_url: https://design.azion.run/components/stats.json
---

# Stats

> A band of headline figures (throughput, uptime, data centers) set in the display face at big-number scale, each in its own cell of a hairline `card-grid` with a short caption underneath. It is the proof band of a marketing page: the one place a page states its numbers, between a `module-header` and the section body.

- Import: `import Stats from '@aziontech/ui/stats'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- Available in: Vue app, docs pages (MDX), site pages (page JSON)
- API as JSON: [stats.json](stats.json)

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

## When to use

- Use Stats inside another band or a hand-built SFC; for product KPIs use StatTile.
- Rendering page JSON, or you need a whole band with no custom content: the section (`stats-section`). Building an SFC by hand, needing slots, or nesting inside another band: the primitive (`stats`).
- To state a handful of measured facts (2–6) as the proof band of a marketing or landing page.
- Whenever the figure itself is the message and the caption only names what was measured.
- Under a `module-header`, as the opening evidence of a section.

## When not to use

- For a single monetary amount: use `currency-amount`, which owns the amount ladder and its symbol placement.
- For a plan's headline price inside a pricing card: use `pricing-card`.
- For tabular or comparable figures a reader will scan row by row: use `table`.
- For a label-and-value pair at body scale inside a card or list: use `item`.

## Do

- The band draws no frame of its own: the rule and the corner marks belong to the `module` or `registration-frame` that the page assembles it into, so a band placed in a framed column never lands a second hairline on the column's own.
- Keep the band to 2–6 figures: it reads as a row, and past six the cells stop being scannable.
- Put the unit in `suffix` and the qualifier in `prefix`, so the figure itself stays the largest, highest-contrast thing in the cell.
- Write a unit in its own case (`ms`, `Tbps`, `GB`): a suffix with a letter is set in the text face (`text-big-number-unit`) at the size the figure sets, because the display face draws lowercase as capitals and `MS` or `TBPS` means another unit. A symbol suffix (`+`, `%`) stays in the display face.
- Keep `label` to a few words: it is set at overline scale and is a caption, not a sentence.
- Round the figures. A band is a claim, not a readout; `99.99%` belongs here, `99.9873%` does not.
- Leave `size` at `medium` unless the band is the page's hero statement (`large`) or sits inside a denser section (`small`).
- A figure never wraps. Each cell is a size container, and the big-number role sets the figure at the smaller of its `size` step and the width that fits the band's longest figure on one line: the band writes the glyph count of its longest figure (prefix, value and suffix) into `--text-big-number-characters` and the width of the gaps between those parts into `--text-big-number-inset`, so every figure in the band is set at the same size and sits on the same line. A long figure in a narrow column shrinks the whole band rather than breaking.

## Related

- [module-header](module-header.md): the framed section header this band usually sits under.
- [card-grid](card-grid.md): the hairline grid the cells sit in; its `gap-px` seams are the rules between them.
- [currency-amount](currency-amount.md): a monetary amount at three reading distances, with symbol handling.
- [pricing-card](pricing-card.md): a plan card, where the headline figure is a price.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `StatsItem[]` | `[]` | The figures rendered as cells, in order; each item is `{ value, label, prefix?, suffix? }` where `value` is the figure, `label` its caption, and `prefix` / `suffix` the qualifier and unit set beside it. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Size token; picks the big-number scale the figures are set at. |

## States

- `data-size` mirrors the `size` prop and drives the figure's type scale
- Empty: when `items` is empty the band renders no cells and draws no frame: a marketing proof band with nothing to prove is absent from the page, not an `empty-state`

## Accessibility

- Keyboard map: none of its own; the band contains no focusable element and is skipped by `Tab`.
- ARIA: each cell is a `<figure>` whose `<figcaption>` carries the caption, so the figure and what it measures are one unit for a screen reader; `prefix` and `suffix` are plain spans inside the figure's text, so the announced value is the whole expression.
- Right-to-left: the figure (prefix, value, suffix) is a left-to-right token in every locale, so it sits in an isolated `dir="ltr"` run: `< 15 ms` keeps its order and its `<` is never mirrored into `>`, which would invert the claim. The figure still starts on the page's start side, and the caption follows the page direction.
- Reflow: a figure never breaks across lines; its prefix, value and suffix stay on one line, and the figure shrinks to fit its cell instead, so there is no horizontal scroll at 320 px or at 200% zoom.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use Stats for a row of measured facts, here four at the default `medium` scale. The unit rides in `suffix` and the qualifier in `prefix`, so the figure itself stays the largest, highest-contrast thing in each cell. A band with no items renders nothing at all.

File: `examples/stats/default.vue`

### Sizes

#### Sizes

Compare every `size` value, one band under the other, to pick a scale. Only the figure moves up the big-number scale: the caption stays at overline scale and the cell keeps its frame, so a denser section can drop to `small` and a page hero can reach for `large` without the band changing shape.

File: `examples/stats/sizes.vue`

### Compositions

#### Markdown

Use this to put the figures in a docs page: `DocMarkdown` turns a `<Stats>` tag into a real `Stats`. Braced attribute values are JSON, so a docs author copies them from the props or a page entry and never imports the component.

File: `examples/stats/markdown.vue`
