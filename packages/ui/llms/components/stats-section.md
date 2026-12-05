# Stats Section

> The proof-by-numbers band of a marketing page: a framed row of big figures, each with its caption and optional prefix or unit. It is a page section — the site places it from a `{ _id: 'stats-section', props }` entry and binds `props` straight onto it — and it composes `module`, `registration-frame` and `stats`, which owns the figures' scale and layout.

- Import: `import StatsSection from '@aziontech/ui/stats-section'`
- Category: section · Surface: site · Structure: monolithic
- API as JSON: [stats-section.json](stats-section.json)

## When to use

- Use StatsSection for a band of proof figures placed from page JSON.
- Rendering page JSON, or you need a whole band with no custom content → the section (`stats-section`). Building an SFC by hand, needing slots, or nesting inside another band → the primitive (`stats`).
- To state reach, scale or results in three to five figures right after a hero or a claim.

## Do

- Keep `value` short and the unit in `suffix`, so the figure reads at a glance.
- Three to five items; more than that and the figures stop reading as a band.

## Don’t

- For figures that need a quote or a logo beside them → use `network-section` or `logo-wall-section`.
- For a single figure inside another band → use `stats` directly.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [stats](stats.md) — the figure row this band frames.
- [network-section](network-section.md) — the band that pairs claims with client outcomes.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `items` | `StatsSectionItem[]` | `[]` | false | The figures rendered as cells, in order; each item is `{ value, label, prefix?, suffix? }` where `value` is the figure, `label` its caption, and `prefix` / `suffix` the qualifier and unit set beside it. |
| `anchor` | `string` | `''` | false | In-page id set on the band so a `#hash` link can scroll to it. |
| `eyebrow` | `string` | `''` | false | Eyebrow above the headline; shown only with a title. |
| `title` | `string` | `''` | false | Headline over the figures; the band draws no header when empty. |
| `primaryAction` | `ModuleHeaderAction` | `undefined` | false | Large button in the header; `{ label, href, trailing?, target? }`. Shown only with a title, a label and a link. |
| `secondaryAction` | `ModuleHeaderAction` | `undefined` | false | Second, outlined button beside the first; `{ label, href, trailing?, target? }`. Shown only with a title, a label and a link. |

## States

- Visual states: `default`
- Header: with a `title` the band opens on the shared section header (eyebrow, headline, and the primary and outlined secondary buttons at its end); without one it is the bare figure row
- Empty: when `items` is empty the band renders nothing — a proof band with nothing to prove is absent from the page

## Accessibility

- Visible focus: only the header buttons are interactive, with the `Button` focus ring.
- Keyboard map: Tab reaches the header buttons in order.
- ARIA: without a title the band is an unnamed `section`, and the figures' semantics (each figure paired with its caption) belong to `stats`; with a `title` the band is a region named by it, its one landmark, with the headline as its `h2`.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): owned by `stats`.
- `motion-reduce:transition-none motion-reduce:transform-none` — the band adds no motion.
- Touch target ≥40×40 px — the header buttons are large `Button`s.

## Right-to-left

- Layout: logical utilities only; the figure row follows the direction as `stats` lays it out.
- Icons: none.
- Keyboard: the header buttons follow the reading order.
- User data: none.

## Internationalization

No built-in strings: every visible and announced text is a prop from the page JSON.

- Formatting: none.

## Responsive

- Container queries: none of its own; `stats` makes each cell a size container and shrinks its figures to fit, so a figure never wraps.
- Narrow (below `md`): the figures stack as `stats` stacks them; the frame rules stay full width.
- Touch: the header buttons are large buttons.
- Reflow: no horizontal scroll at 320 px and 200 % zoom.

## Examples

### Default

```vue
<script setup>
  import StatsSection from '@aziontech/ui/stats-section'
</script>

<template>
  <StatsSection
    :items="[
      { value: '100', suffix: 'ms', label: 'Median response, worldwide' },
      { value: '24', suffix: '/7', label: 'Support on every plan' },
      { value: '99.99', suffix: '%', label: 'Availability, contractual' }
    ]"
  />
</template>
```
