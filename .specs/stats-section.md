---
name: stats-section
category: section
structure: monolithic
status: implemented
spec_version: 8
created: 2026-11-04
last_updated: 2026-12-28
checksum: 6f7d8776a6a4d5aaf5c34edb420a5e16f1563da0bf854ad9cdf07428fffb7457
template: 2
---

# StatsSection — Component Spec

## Purpose

The proof-by-numbers band of a marketing page: a framed row of big figures, each with its caption and optional prefix or unit, optionally opened by a section header with a supporting sentence and up to two buttons. It is a page section: the site places it from a `{ _id: 'stats-section', props }` entry and binds `props` straight onto it, and it composes `module`, `module-header`, `registration-frame` and `stats`, which owns the figures' scale and layout. The frame draws a registration mark on all four corners.

## When to use

- Use StatsSection for a band of proof figures placed from page JSON.
- Rendering page JSON, or you need a whole band with no custom content: the section (`stats-section`). Building an SFC by hand, needing slots, or nesting inside another band: the primitive (`stats`).
- To state reach, scale or results in three to five figures right after a hero or a claim.
- To open a page block with a headline whose proof is the figures under it: set `title` and, when the block leads somewhere, `primaryAction`.

## When NOT to use

- For figures that need a quote or a logo beside them: use `network-section` or `logo-wall-section`.
- For a single figure inside another band: use `stats` directly.

## Related

- `stats`: the figure row this band frames.
- `network-section`: the band that pairs claims with client outcomes.

## Best practices

- Keep `value` short and the unit in `suffix`, so the figure reads at a glance.
- Three to five items; more than that and the figures stop reading as a band.
- Use `title-align="split"` with `size="large"` when the headline is the statement and the figures back it up.

## Usage

```vue
<script setup>
  import StatsSection from '@aziontech/ui/stats-section'
</script>

<template>
  <StatsSection
    title="Win more deals with Azion"
    title-align="split"
    size="large"
    :primary-action="{ label: 'Become a partner', href: 'https://example.com/partners', trailing: true }"
    :items="[
      { value: '100', suffix: '+', label: 'data centers' },
      { value: '30', suffix: 'ms', label: 'median latency' },
      { value: '100', suffix: '%', label: 'availability' }
    ]"
  />
</template>
```

## Props

| Prop              | Type                 | Default     | Required | JSDoc                                                                                                                                                                                                      |
| ----------------- | -------------------- | ----------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `items`           | `StatsSectionItem[]` | `[]`        | false    | The figures rendered as cells, in order; each item is `{ value, label, prefix?, suffix? }` where `value` is the figure, `label` its caption, and `prefix` / `suffix` the qualifier and unit set beside it. |
| `anchor`          | `string`             | `''`        | false    | In-page id set on the band so a `#hash` link can scroll to it.                                                                                                                                             |
| `eyebrow`         | `string`             | `''`        | false    | Eyebrow above the headline; shown only with a title.                                                                                                                                                       |
| `title`           | `string`             | `''`        | false    | Headline over the figures; the band draws no header when empty.                                                                                                                                            |
| `description`     | `string`             | `''`        | false    | Supporting sentence under the headline; shown only with a title.                                                                                                                                           |
| `titleAlign`      | `ModuleHeaderAlign`  | `'center'`  | false    | Layout of the header: `center` stacks and centers it, `start` stacks it at the start edge, `split` sets the headline and its description in two columns.                                                   |
| `size`            | `ModuleHeaderSize`   | `'medium'`  | false    | Step of the headline on the heading scale.                                                                                                                                                                 |
| `primaryAction`   | `ModuleHeaderAction` | `undefined` | false    | Large button in the header; `{ label, href, trailing?, target? }`. Shown only with a title, a label and a link.                                                                                            |
| `secondaryAction` | `ModuleHeaderAction` | `undefined` | false    | Second, outlined button beside the first; `{ label, href, trailing?, target? }`. Shown only with a title, a label and a link.                                                                              |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`
- Visual state `with-header`: with a `title` the band opens on the shared section header (eyebrow, headline, description, and the primary and outlined secondary buttons), laid out by `titleAlign` and stepped by `size`; without one it is the bare figure row
- Frame: the figure row's registration frame draws a mark on all four corners
- Empty: when `items` is empty the band renders nothing, a proof band with nothing to prove is absent from the page

## Motion & Animations

_none_

## Tokens

| Region                | Token (TOKENS.md)       |
| --------------------- | ----------------------- |
| frame rules and marks | `var(--border-default)` |
| anchor scroll offset  | `var(--spacing-2xl)`    |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_ | — | — |

## Accessibility (WCAG 2.2 AA)

- Visible focus: only the header buttons are interactive, with the `Button` focus ring.
- Keyboard map: Tab reaches the header buttons in order.
- ARIA: without a title the band is an unnamed `section`, and the figures' semantics (each figure paired with its caption) belong to `stats`; with a `title` the band is a region named by it, its one landmark, with the headline as its `h2`.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): owned by `stats`.
- `motion-reduce:transition-none motion-reduce:transform-none`: the band adds no motion.
- Touch target: the header buttons are large `Button`s.

## Internationalization

No built-in strings: every visible and announced text is a prop from the page JSON.

- Formatting: none.

## Right-to-left

- Layout: logical utilities only; the figure row follows the direction as `stats` lays it out.
- Icons: none.
- Keyboard: the header buttons follow the reading order.
- User data: none.

## Responsive

- Container queries: none of its own; `stats` makes each cell a size container and shrinks its figures to fit, so a figure never wraps.
- Narrow (below `md`): the figures stack as `stats` stacks them; the frame rules stay full width.
- Touch: the header buttons are large buttons.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Performance

- Bundle budget: the `stats-section` entry in `.size-limit.json` (the header buttons bring `Button`).
- Runtime budget: none: static.
- Heavy parts: none.

## Examples

- Default
- Sizes: the whole `size` scale side by side, to pick the step of the headline: `small` for a band deep in a page, `medium` (the default) for most bands, and `large` when the headline is the statement the figures back up.
- Site JSON `site-reach.json` carries the optional header (eyebrow, title and one action).
- Site JSON `site-marketplace.json` opens the figures on a split, large header with a description and one action (the Marketplace band of the 5.x `stats-band`).

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
