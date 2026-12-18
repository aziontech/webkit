---
name: card-grid
category: layout
structure: composition
status: implemented
spec_version: 4
checksum: 84efef22eef58856e657523cccf8938648299e3b91a1112d6d3d01b264ecf076
style_seam: true
created: 2026-09-23
last_updated: 2026-11-18
---

# Card Grid — Component Spec

## Purpose

The responsive cell grid of the page language, in three registers: spaced cards separated by real gutters, a hairline box grid whose internal rules are the gaps themselves, and a framed grid whose cells are real `registration-frame` elements. The `frame` register is the one that composes: each `CardGrid.Cell` draws its own rules and corner marks and carries its own fill, so the grid needs no background trick and nests flush inside a column that already owns the outer edges.

## When to use

- For a row or block of equal cells that should fan out from one column on a phone to several on a wide screen.
- With `variant` set to `frame` whenever the cells are real content (a `feature-item`, a claim, a figure) and should carry the page's frame language, corner marks included.
- For the hairline cell grid a `module` body holds, with `variant` set to `divider`.
- For a row of self-contained cards with gutters between them, with the default `gap`.

## When NOT to use

- For a mosaic whose cells claim different numbers of columns and rows: use `bento-grid`, which is this grid with spans.
- For a single framed box: use `registration-frame`.
- For one card with a header, content and footer: use `card`.
- For the band that wraps the grid: use `module`.
- For tabular data a reader scans row by row: use `table`.

## Related

- `bento-grid`: the same framed grid with unequal cells; reach for it when one claim deserves more room than the rest.
- `feature-item`: the glyph, headline and sentence a `frame` cell usually holds.
- `module`: the band whose body holds this grid.
- `container`: the column whose vertical rules the `divider` and flush `frame` grids deliberately do not repeat.
- `registration-frame`: the frame each `frame` cell is drawn with, and the framed box a `gap` cell may be built from.
- `card`: a padded card surface, the usual child of a `gap` grid.

## Best practices

- **Do** hand the grid however many cells the content has. The default `balanced` layout takes the fewest rows `columns` allows and the narrowest track count that keeps them, so a count that splits evenly fills every row; a short last row keeps the track width and starts at the start edge, its trailing tracks left empty, as azion.com lays out its grids (compliance badges, the use-case grid). Under `columns: 3` that is 1 > one full-width cell, 2 > halves, 3 > thirds, 4 > 2 × 2, 5 > 3 + 2, 6 > 3 + 3, 7 > 3 + 3 + 1; under `columns: 4`, 4 > four across, 5 > 3 + 2, 6 > 3 + 3, 7 > 4 + 3; under `columns: 5`, 5 > five across. Below `lg` the same rule runs against two columns (`sm`) and against `mobileColumns` (phone), so 4 cells are 2 × 2 on a tablet and four across from `lg`.
- **Don't** pick `columns` from the item count or pad the list with placeholder cells. `columns` is the most a row may hold, not how many it must; the track count already drops to the even split (2 > halves, 4 > 2 × 2), and a short last row is never stretched across the empty tracks: a stretched last cell reads as a different, wider card.
- **Don't** reach for `layout="fixed"` to fix a count: keep it for tiles whose width must not change from row to row, square logo tiles, a cell that spans rows (`customer-use-cases-section`) or columns (`subject-grid-section`'s closing cell), a floor that keeps its track count whatever it holds (`network-section` benefits), a wall that overrides the track count. Anything else that wants unequal cells belongs in `bento-grid`.
- Prefer `frame` over `divider` for new work. The hairline register depends on every child filling its own background; the framed register draws real rules, so a cell that forgets its fill still reads correctly, and the corner marks come with it.
- Give every child of a `divider` grid its own background fill, or the gap trick has nothing to show through and the whole band goes the colour of the rule.
- Leave the perimeter to the container: the `divider` register draws no outer border, and a `frame` grid set to `flush` withholds its own top and left rules so a surrounding `registration-frame` keeps one hairline per edge.
- Let the grid draw the rules. Do not add borders inside a `frame` cell, or the shared edges double.
- Give a cell `variant="none"` and `:padded="false"` when its own content paints the cell: a media layer, a brand fill, or a link that must be the whole tile.
- Reach for `mobileColumns` of `2` only for short, glyph-led cells; a cell carrying a description reads better one-up on a phone.

## Usage

```vue
<script setup>
  import CardGrid from '@aziontech/ui/card-grid'
  import FeatureItem from '@aziontech/ui/feature-item'
</script>

<template>
  <CardGrid
    variant="frame"
    :columns="3"
  >
    <CardGrid.Cell variant="canvas">
      <FeatureItem
        icon="az az-edge-nodes"
        title="Consistent global speed"
        description="Serve content across hundreds of locations."
      />
    </CardGrid.Cell>
    <CardGrid.Cell variant="canvas">
      <FeatureItem
        icon="az az-load-balancer"
        title="Safer high-traffic launches"
        description="Scale from routine traffic to campaign spikes."
      />
    </CardGrid.Cell>
    <CardGrid.Cell
      variant="none"
      :padded="false"
    >
      <a href="/platform">A cell that paints itself</a>
    </CardGrid.Cell>
  </CardGrid>
</template>
```

Tree-shaking alternative: the standalone root and cell from their own entries (no `Object.assign` compound pulled in):

```vue
<script setup>
  import CardGrid from '@aziontech/ui/card-grid-root'
  import CardGridCell from '@aziontech/ui/card-grid-cell'
</script>
```

## Sub-components

- `card-grid-cell/card-grid-cell.vue`: one cell of the `frame` register; wraps `registration-frame` so the cell owns its own rules and corner marks, and takes the fill it carries (`variant`) and whether it pads its content (`padded`). It claims exactly one column: a cell that claims more belongs in `bento-grid`.

Cell props: `variant` (`'surface' | 'canvas' | 'none'`, default `'surface'`), the cell's fill, where `none` leaves the surface to the composed content; `padded` (`boolean`, default `true`): off for a cell whose content reaches its edges.

The cell's `registration-frame` is set `flush` on its top and left edges, so it draws only its right and bottom rules; the grid root draws the matching top and left ones. That is what gives the block one hairline per edge instead of two at every junction.

The compound `index.ts` annotates the `Object.assign` result with an explicit `typeof CardGrid & { Cell: typeof CardGridCell }` type. Without it, declaration emit expands the root's private `Props` interface and `vue-tsc` fails with TS4082 ("default export of the module has or is using private name"). Do not simplify it back to a bare `Object.assign`.

## Props

| Prop            | Type                    | Default      | Required | JSDoc                                                                                                                                                                                                                                                                                                                                                                                    |
| --------------- | ----------------------- | ------------ | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `variant`       | `CardGridVariant`       | `'gap'`      | false    | Register of the grid: gutters between self-contained cards, hairline rules drawn by the gaps, or framed cells that draw their own rules and marks.                                                                                                                                                                                                                                       |
| `columns`       | `CardGridColumns`       | `3`          | false    | How many columns the grid fans out to at the large breakpoint.                                                                                                                                                                                                                                                                                                                           |
| `mobileColumns` | `CardGridMobileColumns` | `1`          | false    | How many columns the grid holds below the small breakpoint.                                                                                                                                                                                                                                                                                                                              |
| `dividerColor`  | `CardGridDividerColor`  | `'default'`  | false    | Weight of the hairline rules in the `divider` register.                                                                                                                                                                                                                                                                                                                                  |
| `flush`         | `boolean`               | `false`      | false    | In the `frame` register, the surrounding frame already draws the grid's outer rules: the grid drops its own top and left ones and lays its right and bottom ones onto the frame's, so a framed column keeps one hairline per edge.                                                                                                                                                       |
| `layout`        | `CardGridLayout`        | `'balanced'` | false    | How the cells fill the rows: `balanced` picks the narrowest track count that keeps the fewest rows `columns` allows, so a count that splits evenly fills every row (2 > halves, 4 > 2 × 2), and a short last row keeps the track width with its trailing tracks left empty, as azion.com does (5 > 3 + 2, 7 > 3 + 3 + 1); `fixed` keeps a strict `columns`-wide grid whatever the count. |

## Events

| _none_ | — | — |

## Slots

| Slot      | Scope | Notes                                                                                                                                                 |
| --------- | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `default` | —     | The cells, in reading order. In the `frame` register they are `CardGrid.Cell` elements; in the `divider` register each cell fills its own background. |

## States

- Visual states: `default`
- `data-variant` carries the register
- `data-columns` carries the large-breakpoint column count
- `data-mobile-columns` carries the small-breakpoint column count
- `data-divider-color` carries the hairline weight
- `data-flush` mirrors `flush`, and is what withholds the `frame` grid's own outer rules
- `data-layout` mirrors `layout`; `data-count` carries how many cells render (comments and empty text are not cells)
- The root is a CSS grid of equal tracks; it sets `--card-grid-columns-base`, `--card-grid-columns-sm` and `--card-grid-columns-lg` to the track count each breakpoint resolves to (`balanced`: the narrowest count for the fewest rows; `fixed`: `mobileColumns`, two, `columns`); every direct child is set to `height: auto` and stretches to its row; the counts come from the render, so the server HTML and the hydrated page lay out the same
- `data-fill-trailing` marks a `balanced` `divider` grid: its `::after` fills the trailing empty tracks of a short last row with `--bg-canvas` (spanning `--card-grid-rest`, hidden when the row is full), so the rule colour the gaps show through never shows as a block
- `data-filled` mirrors whether any cell renders, so an empty `frame` grid draws no stray rules
- `data-variant` and `data-padded` on each cell's content box mirror its fill and its padding
- Empty: a `frame` grid with no cells renders no rules, so an unfilled grid leaves no empty frame on the page

## Motion & Animations

_none_

## Tokens

| Region                             | Token (TOKENS.md)       |
| ---------------------------------- | ----------------------- |
| hairline rule                      | `var(--border-default)` |
| hairline rule, muted               | `var(--border-muted)`   |
| cell surface (`variant="surface"`) | `var(--bg-surface)`     |
| cell surface (`variant="canvas"`)  | `var(--bg-canvas)`      |
| gutter                             | `var(--spacing-md)`     |
| spacing (cell padding)             | `var(--spacing-xl)`     |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: not applicable: the grid and its cells are containers; controls composed into a cell keep their own `focus-visible:ring-2 focus-visible:ring-(--ring-color)` ring.
- Keyboard map: none: the grid is not focusable; `Tab` order follows the cells in DOM order, which is reading order at every breakpoint.
- ARIA: the root adds no role, so a list composed into it keeps its own semantics and the cells reach the accessibility tree unchanged; a cell adds no role either, so headings composed inside it keep the document outline the page intends.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): the rules are non-informational decoration; a `frame` cell provides `var(--bg-surface)` or `var(--bg-canvas)`, and a `variant="none"` cell hands both the fill and its contrast to the composed content.
- `motion-reduce:transition-none motion-reduce:transform-none`, not applicable, the component is static.
- Touch target ≥40×40 px, not applicable, no interactive control of its own.

## Examples

- Default
- Gap: use to lay out self-contained cards that draw their own frame: `variant="gap"`, the default, leaves gutters between them and draws no rules.
- Divider: use for plain cells separated by hairlines: in `divider` the seams are the grid's own 1px gaps, so every cell must fill its own background.
- DividerColor: the muted hairline weight (mutually-exclusive state of the `dividerColor` prop)
- Frame: a framed grid whose cells carry a fill and an unpadded one (justified: `CardGrid.Cell`'s `variant` and `padded` only read as a set, on the register the sub-component exists for; one story shows the whole possibility space instead of three near-identical ones)
- Columns: composite story rendering the column counts side-by-side (justified: a column count is only legible against another)
- Balanced: composite rendering two, four, five and seven framed cells under `columns: 3` (justified: the default row rule only reads across item counts, and it is the behaviour an author most needs to see)

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/semantic/animations.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const kindClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `contributing/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `contributing/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond Default + Types + Sizes + state examples (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Examples" section explicitly justifies the addition. Do not split Types/Sizes into one-example-per-variant — the composite examples are the canonical pattern.
- Do not edit `contributing/docs/TOKENS.md` or `contributing/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `contributing/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
