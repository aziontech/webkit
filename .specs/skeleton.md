---
name: skeleton
category: feedback
structure: monolithic
status: implemented
spec_version: 7
figma:
  url: https://www.figma.com/design/t97pXRs7xME3SJDs5iZ5RF/Webkit?node-id=479-881
  node_id: 479:881
checksum: fec286505d1f5539c41f98eaf7cb5d331fd86c069f54be8a256278a2d1ee3024
created: 2026-06-23
last_updated: 2026-12-28
---

# Skeleton — Component Spec

## Purpose

Use Skeleton when a region with a known shape (text, table rows, cards, avatars) is still loading: the default answer to 'show a loading state'. For an inline busy mark use Spinner, for work with a measurable amount use Progress, and for a generative AI answer use ResponseLoading.

A loading placeholder that reserves the space of content while it loads, gently pulsing to signal activity. Use it in place of text lines, media, or avatars during fetches; unlike `status-indicator` (which communicates a settled state) the skeleton is a transient, decorative stand-in. Two geometries cover the common cases: a rounded rectangular block (`rectangle`) and a `circle` (for avatars / icons).

## When to use

- Content is loading and its final layout is known: text lines, cards, media blocks.
- Avatar and icon placeholders, with `variant="circle"`.

## When NOT to use

- The duration is unknown and no layout is reserved: use `progress` with `indeterminate`, or `spinner`.
- Rows of a `data-table`: use its `loading` prop, which renders skeleton rows aligned to the columns.
- Loading finished with no data: use `empty-state`.
- A settled state such as Active or Failed: use `status-indicator`.

## Related

- `progress`: measured or indeterminate progress of a task, not a placeholder.
- `spinner`: compact busy glyph for buttons and inline status.
- `empty-state`: what replaces the skeleton when the request returns nothing.
- `data-table`: its `loading` prop renders skeleton rows for you.

## Best practices

- Size each skeleton like the content it stands in for (`width`, `height`) so nothing shifts when the data arrives.
- For `variant="circle"`, set `width` and `height` to the same value.
- The skeleton is `aria-hidden`. Mark the container you own with `aria-busy="true"` while it loads.
- Keep `animated` on (the default). The shimmer already turns off under reduced motion; use `:animated="false"` only for static captures.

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

## Props

| Prop       | Type                      | Default       | Required | JSDoc                                                            |
| ---------- | ------------------------- | ------------- | -------- | ---------------------------------------------------------------- |
| `variant`  | `'rectangle' \| 'circle'` | `'rectangle'` | false    | Geometry: a rounded rectangular block (`rectangle`) or a circle. |
| `width`    | `string`                  | `'100%'`      | false    | CSS width (any length); a rectangle never grows past its container. |
| `height`   | `string`                  | `'1rem'`      | false    | CSS height (any length); for a circle, set equal to `width`.     |
| `animated` | `boolean`                 | `true`        | false    | Shimmer while loading; suppressed under reduced motion.          |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | Leaf placeholder; renders no content. |

## States

- Visual states: `default` (a single decorative placeholder; no hover/focus/active: it is not interactive)
- `data-variant` mirrors `variant` (`rectangle` | `circle`)
- `data-animated` is present when `animated` is true (drives the shimmer)

## Motion & Animations

| Trigger                    | Animation / Transition                                  | Token (see `contributing/docs/TOKENS.md` § Animations)                                                                      | Reduced-motion fallback                                                        |
| -------------------------- | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| while loading (`animated`) | `animate-shimmer` (linear gradient sweep over the fill) | `--animate-shimmer` (`primitives/animations/animate.js`) + `@keyframes shimmer` (`primitives/animations/keyframes.js`) | gated behind `motion-safe:` (no sweep) + `motion-reduce:animate-none` (static) |

## Tokens

| Region                     | Token (TOKENS.md)                 |
| -------------------------- | --------------------------------- |
| fill                       | `var(--bg-placeholder)`           |
| shimmer sweep              | `var(--bg-placeholder-highlight)` |
| shape radius (`rectangle`) | `var(--shape-control)`            |

`--bg-placeholder` and `--bg-placeholder-highlight` are **translucent** (alpha) by design: the fill composites over whatever surface the placeholder sits on (`--bg-canvas`, `--bg-surface`, `--bg-surface-raised`), so a single value per mode keeps the contrast correct everywhere. The sweep is a white alpha in both modes: it lightens the fill rather than replacing it, so the animated and static states share the same base tone.

## Theme gaps

| _none_ | — | Both prior gaps are closed: `--bg-placeholder` / `--bg-placeholder-highlight` are documented in `contributing/docs/TOKENS.md` § Colors → Loading placeholders, and `--animate-shimmer` in § Animations. |

## Accessibility (WCAG 2.2 AA)

- The skeleton is decorative: `aria-hidden="true"` so assistive tech skips it. The loading status is conveyed by the surrounding region (e.g. `aria-busy="true"` on the container the consumer owns), not by the placeholder itself.
- Not focusable, not interactive: no keyboard map, no focus ring.
- The shimmer is gated behind `motion-safe:` and `motion-reduce:animate-none` suppresses it for users who prefer reduced motion (static flat fill).

## Examples

This component has no `size` axis, so the canonical Sizes example does not apply.

- Default
- Circle: `variant="circle"` for a round element while it loads, such as an avatar.
- Static: `animated: false`; demonstrates the non-shimmering placeholder. Justified because `animated` is a distinct state of the component and the shimmer cannot be seen in a static screenshot.
- OnSurfaces: use any surface behind a skeleton: here the same placeholder sits on the canvas, a surface and a raised surface.

## Constraints — DO NOT

Every constraint in [`_constraints.md`](_constraints.md) applies to this component. Read that file before you write or change any of its code.
