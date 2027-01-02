---
title: Skeleton
description: "Use Skeleton when a region with a known shape (text, table rows, cards, avatars) is still loading: the default answer to 'show a loading state'."
import: "@aziontech/ui/skeleton"
structure: monolithic
stability: ga
url: https://design.azion.run/components/skeleton
md_url: https://design.azion.run/components/skeleton.md
json_url: https://design.azion.run/components/skeleton.json
---

# Skeleton

> Use Skeleton when a region with a known shape (text, table rows, cards, avatars) is still loading: the default answer to 'show a loading state'. For an inline busy mark use Spinner, for work with a measurable amount use Progress, and for a generative AI answer use ResponseLoading. A loading placeholder that reserves the space of content while it loads, gently pulsing to signal activity. Use it in place of text lines, media, or avatars during fetches; unlike `status-indicator` (which communicates a settled state) the skeleton is a transient, decorative stand-in. Two geometries cover the common cases: a rounded rectangular block (`rectangle`) and a `circle` (for avatars / icons).

- Import: `import Skeleton from '@aziontech/ui/skeleton'`
- Classes on the tag: layout utilities only (margin, flex and grid placement, width, order, self-alignment); the look comes from props.
- API as JSON: [skeleton.json](skeleton.json)

## Usage

```vue
<script setup>
  import Skeleton from '@aziontech/ui/skeleton'
</script>

<template>
  <Skeleton
    width="240px"
    height="100px"
  />
  <Skeleton
    variant="circle"
    width="100px"
    height="100px"
  />
</template>
```

## When to use

- Content is loading and its final layout is known: text lines, cards, media blocks.
- Avatar and icon placeholders, with `variant="circle"`.

## When not to use

- The duration is unknown and no layout is reserved: use `progress` with `indeterminate`, or `spinner`.
- Rows of a `data-table`: use its `loading` prop, which renders skeleton rows aligned to the columns.
- Loading finished with no data: use `empty-state`.
- A settled state such as Active or Failed: use `status-indicator`.

## Do

- Size each skeleton like the content it stands in for (`width`, `height`) so nothing shifts when the data arrives.
- For `variant="circle"`, set `width` and `height` to the same value.
- The skeleton is `aria-hidden`. Mark the container you own with `aria-busy="true"` while it loads.
- Keep `animated` on (the default). The shimmer already turns off under reduced motion; use `:animated="false"` only for static captures.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `kind` is now `variant`; values: `shape` → `rectangle`.

## Related

- [progress](progress.md): measured or indeterminate progress of a task, not a placeholder.
- [spinner](spinner.md): compact busy glyph for buttons and inline status.
- [empty-state](empty-state.md): what replaces the skeleton when the request returns nothing.
- [data-table](data-table.md): its `loading` prop renders skeleton rows for you.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `variant` | `'rectangle' \| 'circle'` | `'rectangle'` | Geometry: a rounded rectangular block (`rectangle`) or a circle. |
| `width` | `string` | `'100%'` | CSS width (any length); a rectangle never grows past its container. |
| `height` | `string` | `'1rem'` | CSS height (any length); for a circle, set equal to `width`. |
| `animated` | `boolean` | `true` | Shimmer while loading; suppressed under reduced motion. |

## States

- Visual states: `default` (a single decorative placeholder; no hover/focus/active: it is not interactive)
- `data-variant` mirrors `variant` (`rectangle` | `circle`)
- `data-animated` is present when `animated` is true (drives the shimmer)

## Accessibility

- The skeleton is decorative: `aria-hidden="true"` so assistive tech skips it. The loading status is conveyed by the surrounding region (e.g. `aria-busy="true"` on the container the consumer owns), not by the placeholder itself.
- Not focusable, not interactive: no keyboard map, no focus ring.
- The shimmer is gated behind `motion-safe:` and `motion-reduce:animate-none` suppresses it for users who prefer reduced motion (static flat fill).

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Variants

#### Default

The default `rectangle`, a rounded block with a shimmer. Use it in place of text lines, cards and media while they load.

File: `examples/skeleton/default.vue`

#### Circle

`variant="circle"` for a round element while it loads, such as an avatar. Set `height` equal to `width`.

File: `examples/skeleton/circle.vue`

### States

#### Static

A placeholder without the shimmer, with `animated` set to `false`. Use it only for static captures, such as screenshots; every skeleton already holds still under reduced motion, so keep `animated` on everywhere else.

File: `examples/skeleton/static.vue`

### Layout

#### On surfaces

Use any surface behind a skeleton: here the same placeholder sits on the canvas, a surface and a raised surface. The fill is `var(--bg-placeholder)`, a translucent role rather than an opaque surface, so it composites over whatever sits behind it and holds its contrast on every layer, in both themes. Built from a surface token instead, a placeholder is only legible on the one surface it was picked against.

File: `examples/skeleton/on-surfaces.vue`
