# Skeleton

> Use Skeleton when a region with a known shape (text, table rows, cards, avatars) is still loading: the default answer to 'show a loading state'. For an inline busy mark use Spinner, for work with a measurable amount use Progress, and for a generative AI answer use ResponseLoading. A loading placeholder that reserves the space of content while it loads, gently pulsing to signal activity. Use it in place of text lines, media, or avatars during fetches; unlike `status-indicator` (which communicates a settled state) the skeleton is a transient, decorative stand-in. Two geometries cover the common cases: a rounded rectangular block (`rectangle`) and a `circle` (for avatars / icons).

- Import: `import Skeleton from '@aziontech/ui/skeleton'`
- Category: feedback · Surface: app · Structure: monolithic
- API as JSON: [skeleton.json](skeleton.json)

## When to use

- Content is loading and its final layout is known: text lines, cards, media blocks.
- Avatar and icon placeholders, with `variant="circle"`.

## Do

- Size each skeleton like the content it stands in for (`width`, `height`) so nothing shifts when the data arrives.
- For `variant="circle"`, set `width` and `height` to the same value.
- The skeleton is `aria-hidden`. Mark the container you own with `aria-busy="true"` while it loads.
- Keep `animated` on (the default). The shimmer already turns off under reduced motion; use `:animated="false"` only for static captures.

## Don’t

- The duration is unknown and no layout is reserved: use `progress` with `indeterminate`, or `spinner`.
- Rows in a data-driven `table`: use the `table` `loading` prop, which renders aligned skeleton rows.
- Loading finished with no data: use `empty-state`.
- A settled state such as Active or Failed: use `status-indicator`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [progress](progress.md): measured or indeterminate progress of a task, not a placeholder.
- [spinner](spinner.md): compact busy glyph for buttons and inline status.
- [empty-state](empty-state.md): what replaces the skeleton when the request returns nothing.
- [table](table.md): its `loading` prop renders skeleton rows for you.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `variant` | `'rectangle' \| 'circle'` | `'rectangle'` | false | Geometry: a rounded rectangular block (`rectangle`) or a circle. |
| `width` | `string` | `'100%'` | false | CSS width (any length); a rectangle never grows past its container. |
| `height` | `string` | `'1rem'` | false | CSS height (any length); for a circle, set equal to `width`. |
| `animated` | `boolean` | `true` | false | Shimmer while loading; suppressed under reduced motion. |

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
