---
title: "Registration Frame"
description: "The registration frame: a hairline box with a small square set inside each corner and an optional linear hatch texture behind its content."
import: "@aziontech/ui/registration-frame"
structure: monolithic
stability: ga
url: https://design.azion.run/components/registration-frame
md_url: https://design.azion.run/components/registration-frame.md
json_url: https://design.azion.run/components/registration-frame.json
---

# Registration Frame

> The registration frame: a hairline box with a small square set inside each corner and an optional linear hatch texture behind its content. Every side and every corner is addressable on its own, so frames stack and abut without doubling a rule or a mark. It is the container every framed page section is built from (a section title, the gap between two sections, a cell of a divider grid) so a page's rules and corner marks come from one component instead of from per-screen borders.

- Import: `import RegistrationFrame from '@aziontech/ui/registration-frame'`
- Classes on the tag: any class is accepted (style seam: this component is built to be personalized).
- API as JSON: [registration-frame.json](registration-frame.json)

## Usage

```vue
<script setup>
  import RegistrationFrame from '@aziontech/ui/registration-frame'
</script>

<template>
  <RegistrationFrame hatch>
    <div class="p-(--spacing-xl) text-center">Framed content</div>
  </RegistrationFrame>
</template>
```

## When to use

- Wrapping a page section, band, or grid cell that should read as a framed module.
- Building a page whose vertical rhythm is drawn by rules rather than by margins: stack frames and let `flush` collapse each junction to a single hairline.
- Adding the corner registration marks (and optionally the hatch texture) to an area that already has its rules drawn by a surrounding grid: set `borders="none"` and keep `marks`.

## When not to use

- For a card-shaped surface with padding, a header and a footer: use `card` instead.
- For a single separating line between two blocks: use `separator` instead.
- For the empty framed band that separates two sections: use `spacer`, which is this frame configured for that one job.

## Do

- Stack or abut frames with `flush` so a shared edge reads as one hairline instead of two. It subtracts the named sides from this frame's own set, so it works vertically (`flush`, i.e. `top`) and horizontally (`flush="start"`) with the same mechanic.
- Use `borders` rather than overriding the border utilities from the call site: `y` for a full-bleed band that keeps only its top and bottom rules, `none` for a cell of a `gap-px` divider grid whose edges are already drawn by the grid's seams.
- Keep `marks` on: the corner squares are the frame's identity, and they cost nothing when the rules are handed over to a grid. On a shared edge, pair `flush` with the opposite `marks` keyword (`flush` + `marks="bottom"`, `flush="start"` + `marks="end"`) so the junction carries one rule and one mark per corner.
- Never double a line. A frame placed directly in a box whose top and side edges its container already draws (a `module` body with `padded` off, marked `data-frame-edges`) drops its own top and side rules and its two top corner marks: the header's bottom rule and the column's side rules are its edge there, so each seam stays one hairline at every width. Its bottom rule and bottom marks stay; the module that follows it passes `divided` as `false`.
- Name sides and corners logically: `start` and `end` (`top-start`, `bottom-end` for a corner) follow the text direction, so a frame mirrors in right-to-left. The physical names `left`, `right`, `top-left`, `top-right`, `bottom-left` and `bottom-right` are deprecated aliases since 6.0: they still render as `start` and `end`, warn once in development, and are removed in 7.0. `npx @aziontech/ui migrate v6` rewrites them.
- Reach for `hatch` sparingly: one hatched frame per view reads as texture; several read as noise. For a ruled ground, compose `texture` at its `lines` kind inside the frame instead: it is the system's texture layer, and its ink and pitch are tunable from the call site.

## Common mistakes

Names from Azion UI 5 that no longer work (`npx @aziontech/ui migrate v6` rewrites them):

- `borders` values: `left` → `start`, `right` → `end`.
- `flush` values: `left` → `start`, `right` → `end`.
- `marks` values: `left` → `start`, `right` → `end`, `top-left` → `top-start`, `top-right` → `top-end`, `bottom-left` → `bottom-start`, `bottom-right` → `bottom-end`.

## Related

- [spacer](spacer.md): an empty `registration-frame` that holds the air between two sections.
- [module-header](module-header.md): a `registration-frame` around a centered section header.
- [card](card.md): a padded surface with header/content/footer regions; a card, not a frame.
- [separator](separator.md): one hairline with optional centered label; no corners, no content.

## API

### Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `borders` | `'all' \| 'none' \| 'x' \| 'y' \| Side \| Side[]` | `'all'` | Which of the frame's own rules to draw. Takes a keyword (`all`, `none`, `x`, `y`), one side, or a list of sides. |
| `marks` | `'all' \| 'none' \| Edge \| Corner \| Corner[]` | `'all'` | Which corner registration squares to draw. Takes a keyword (`all`, `none`, `top`, `bottom`, `start`, `end`), one corner, or a list of corners. |
| `hatch` | `boolean` | `false` | Show the frame's own linear hatch texture behind the content, faded toward the edges. Prefer `texture`'s `lines` kind for a ruled ground; `spacer` composes that instead. |
| `flush` | `boolean \| Side \| Side[]` | `false` | Which sides a neighbouring frame already draws, so this one does not draw them again. `true` is shorthand for `top`; use `start` for a horizontal row, or a list for a grid cell. |

### Slots

| Slot | Scope | Notes |
| --- | --- | --- |
| `default` | — | Frame content; rendered above the hatch texture and stretched to the frame height. |

## States

- Visual states: `default`
- `data-borders` carries the RESOLVED, space-separated logical side list (`top`, `end`, `bottom`, `start`; `flush` already subtracted), or `none`; a deprecated physical value is written as its logical name
- `data-marks` carries the RESOLVED, space-separated logical corner list (`top-start`, `top-end`, `bottom-start`, `bottom-end`), or `none`
- `data-hatch` present when the hatch texture is drawn, or when a consumer sets it: a component that paints its own texture inside the frame keeps the attribute on this root
- `data-flush` carries the space-separated list of sides a neighbour draws; absent when none do
- Directly inside an element marked `data-frame-edges`, the frame's top and side rules and its two top corner marks are dropped, whatever `borders` and `marks` resolve to; the bottom rule and the bottom marks follow `borders` and `marks` as usual

## Accessibility

- Keyboard map: none: the frame is not focusable and traps nothing; `Tab` order is decided entirely by the slotted content.
- ARIA: the hatch texture and the four corner squares are decorative and carry `aria-hidden="true"`; the root adds no role, so the slotted content's semantics reach the accessibility tree unchanged.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Use to frame one block of content on a page: all four rules plus the corner registration squares, the defaults (`borders="all"`, `marks="all"`). The other examples each change one of `borders`, `marks`, `hatch` or `flush`.

File: `examples/registration-frame/default.vue`

### Content

#### Hatch

Use `hatch` to give a frame a ruled ground: the vertical hatch-line texture, faded toward the edges and rendered behind the content. For a ruled ground on its own, prefer `Texture` with `variant="lines"`.

File: `examples/registration-frame/hatch.vue`

### Layout

#### Borders x

Use `borders="x"` for a column whose top and bottom edges belong to the frames above and below it: it draws only its start and end rules.

File: `examples/registration-frame/borders-x.vue`

#### Borders y

Use `borders="y"` for a full-bleed band: it keeps only the two dividing rules, top and bottom.

File: `examples/registration-frame/borders-y.vue`

#### Borders list

Use a list of sides, such as `:borders="['top', 'start']"`, for a grid cell that draws only the rules its neighbours do not. One side alone is a keyword: `borders="top"`.

File: `examples/registration-frame/borders-list.vue`

#### Borders none

Use `borders="none"` inside a surrounding grid that draws every rule: the frame hands each edge over to it and contributes just the corner marks.

File: `examples/registration-frame/borders-none.vue`

#### Marks top

Use `marks="top"` on the first frame of a stack whose next frame keeps all four corners. Each pair of corner ticks is drawn independently, and `top` and `bottom` are what a stack needs: either the frame above asks for `top` and the frame below keeps its corners, or the frame above keeps its `bottom` pair and the frame below asks for `bottom` only (see Flush). Either way a shared junction carries one mark per corner instead of two a few pixels apart.

File: `examples/registration-frame/marks-top.vue`

#### Marks start

Use `marks="start"` on the first frame of a row: both start corners are ticked, and the next frame draws the corners of the junction. `start` and `end` follow the text direction.

File: `examples/registration-frame/marks-start.vue`

#### Marks corner

Use one corner, such as `marks="top-end"`, when a frame sits at the corner of a larger grid and only that corner needs a tick.

File: `examples/registration-frame/marks-corner.vue`

#### Marks list

Use a list of corners, such as `:marks="['top-start', 'bottom-end']"`, for any set of corners the keywords do not name.

File: `examples/registration-frame/marks-list.vue`

#### Marks none

Use `marks="none"` when a frame should keep its rules but draw no corner squares, such as inside a frame that already ticks its corners.

File: `examples/registration-frame/marks-none.vue`

#### Flush

Use `flush` on the lower of two stacked frames: it names the sides a neighbour already draws, and the bare prop is shorthand for `top`. With `marks="bottom"` the shared edge reads as one hairline with one mark per corner, instead of two rules and four ticks. It is a subtraction from the frame's own side set, not an offset, so nothing overlaps.

File: `examples/registration-frame/flush.vue`

#### Flush start

Use `flush="start"` with `marks="end"` on the second frame of a row, so `flush` works on the horizontal axis too: the shared edge is one hairline with one mark per corner. `start` and `end` follow the text direction; a grid cell takes a list, such as `:flush="['top', 'start']"`.

File: `examples/registration-frame/flush-start.vue`
