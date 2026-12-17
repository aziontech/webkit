---
name: registration-frame
category: layout
structure: monolithic
status: implemented
spec_version: 6
checksum: 25ebe1e6378cc303b0d560696ecf623babfe5f0703da2e60c60fb9f4f8852034
style_seam: true
created: 2026-08-11
last_updated: 2026-12-17
---

# Frame Box — Component Spec

## Purpose

The registration frame: a hairline box with a small square set inside each corner and an optional linear hatch texture behind its content. Every side and every corner is addressable on its own, so frames stack and abut without doubling a rule or a mark. It is the container every framed page section is built from (a section title, the gap between two sections, a cell of a divider grid) so a page's rules and corner marks come from one component instead of from per-screen borders.

## When to use

- Wrapping a page section, band, or grid cell that should read as a framed module.
- Building a page whose vertical rhythm is drawn by rules rather than by margins: stack frames and let `flush` collapse each junction to a single hairline.
- Adding the corner registration marks (and optionally the hatch texture) to an area that already has its rules drawn by a surrounding grid: set `borders="none"` and keep `marks`.

## When NOT to use

- For a card-shaped surface with padding, a header and a footer: use `card` instead.
- For a single separating line between two blocks: use `separator` instead.
- For the empty framed band that separates two sections: use `spacer`, which is this frame configured for that one job.

## Related

- `spacer`: an empty `registration-frame` that holds the air between two sections.
- `module-header`: a `registration-frame` around a centered section header.
- `card`: a padded surface with header/content/footer regions; a card, not a frame.
- `separator`: one hairline with optional centered label; no corners, no content.

## Best practices

- Stack or abut frames with `flush` so a shared edge reads as one hairline instead of two. It subtracts the named sides from this frame's own set, so it works vertically (`flush`, i.e. `top`) and horizontally (`flush="start"`) with the same mechanic.
- Use `borders` rather than overriding the border utilities from the call site: `y` for a full-bleed band that keeps only its top and bottom rules, `none` for a cell of a `gap-px` divider grid whose edges are already drawn by the grid's seams.
- Keep `marks` on: the corner squares are the frame's identity, and they cost nothing when the rules are handed over to a grid. On a shared edge, pair `flush` with the opposite `marks` keyword (`flush` + `marks="bottom"`, `flush="start"` + `marks="end"`) so the junction carries one rule and one mark per corner.
- Never double a line. A frame placed directly in a box whose top and side edges its container already draws (a `module` body with `padded` off, marked `data-frame-edges`) drops its own top and side rules and its two top corner marks: the header's bottom rule and the column's side rules are its edge there, so each seam stays one hairline at every width. Its bottom rule and bottom marks stay; the module that follows it passes `divided` as `false`.
- Name sides and corners logically: `start` and `end` (`top-start`, `bottom-end` for a corner) follow the text direction, so a frame mirrors in right-to-left. The physical names `left`, `right`, `top-left`, `top-right`, `bottom-left` and `bottom-right` are deprecated aliases since 6.0: they still render as `start` and `end`, warn once in development, and are removed in 7.0. `npx @aziontech/ui migrate v6` rewrites them.
- Reach for `hatch` sparingly: one hatched frame per view reads as texture; several read as noise. For a ruled ground, compose `texture` at its `lines` kind inside the frame instead: it is the system's texture layer, and its ink and pitch are tunable from the call site.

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

## Props

| Prop      | Type                                              | Default | Required | JSDoc                                                                                                                                                                             |
| --------- | ------------------------------------------------- | ------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `borders` | `'all' \| 'none' \| 'x' \| 'y' \| Side \| Side[]` | `'all'` | false    | Which of the frame's own rules to draw. Takes a keyword (`all`, `none`, `x`, `y`), one side, or a list of sides.                                                                  |
| `marks`   | `'all' \| 'none' \| Edge \| Corner \| Corner[]`   | `'all'` | false    | Which corner registration squares to draw. Takes a keyword (`all`, `none`, `top`, `bottom`, `start`, `end`), one corner, or a list of corners.                                    |
| `hatch`   | `boolean`                                         | `false` | false    | Show the frame's own linear hatch texture behind the content, faded toward the edges. Prefer `texture`'s `lines` kind for a ruled ground; `spacer` composes that instead.         |
| `flush`   | `boolean \| Side \| Side[]`                       | `false` | false    | Which sides a neighbouring frame already draws, so this one does not draw them again. `true` is shorthand for `top`; use `start` for a horizontal row, or a list for a grid cell. |

`Side` is `'top' | 'end' | 'bottom' | 'start'` (`RegistrationFrameSide`) and `Corner` is `'top-start' | 'top-end' | 'bottom-start' | 'bottom-end'` (`RegistrationFrameCorner`); `x` is `start` and `end`. The deprecated `RegistrationFrameDeprecatedSide` (`left`, `right`) and `RegistrationFrameDeprecatedCorner` (`top-left`, `top-right`, `bottom-left`, `bottom-right`) are still accepted in 6.x and resolve to their logical names.

## Events

| _none_ | — | — |

## Slots

| Slot      | Scope | Notes                                                                              |
| --------- | ----- | ---------------------------------------------------------------------------------- |
| `default` | —     | Frame content; rendered above the hatch texture and stretched to the frame height. |

## States

- Visual states: `default`
- `data-borders` carries the RESOLVED, space-separated logical side list (`top`, `end`, `bottom`, `start`; `flush` already subtracted), or `none`; a deprecated physical value is written as its logical name
- `data-marks` carries the RESOLVED, space-separated logical corner list (`top-start`, `top-end`, `bottom-start`, `bottom-end`), or `none`
- `data-hatch` present when the hatch texture is drawn, or when a consumer sets it: a component that paints its own texture inside the frame keeps the attribute on this root
- `data-flush` carries the space-separated list of sides a neighbour draws; absent when none do
- Directly inside an element marked `data-frame-edges`, the frame's top and side rules and its two top corner marks are dropped, whatever `borders` and `marks` resolve to; the bottom rule and the bottom marks follow `borders` and `marks` as usual

## Motion & Animations

_none_

## Tokens

| Region      | Token (TOKENS.md)       |
| ----------- | ----------------------- |
| frame rule  | `var(--border-default)` |
| corner mark | `var(--border-default)` |
| hatch line  | `var(--border-default)` |
| hatch pitch | `var(--spacing-lg)`     |

## Theme gaps

<!-- The frame uses the theme's own border tokens with no local override, so it inherits whatever
     they resolve to. While those tokens are alpha, a rule paints a different colour on every
     backdrop and the hatch reads faint; `flush` already keeps a shared edge to one rule, so
     nothing doubles either way. Making them opaque is a theme concern, tracked separately. -->

| Figma variable      | Temporary primitive                                                   | Follow-up                                                                                                                                                                                                                                                                                                                                                             |
| ------------------- | --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| opaque neutral rule | `var(--border-default)` / `var(--border-muted)` as they resolve today | The neutral border tokens are semi-transparent, so a frame rule has no fixed identity — it paints one colour on `--bg-canvas` and a brighter one on `--bg-surface-overlay` — and the hatch inherits that faintness. Making both opaque steps of the surface palette is [#889](https://github.com/aziontech/webkit/pull/889); the frame needs no change when it lands. |

## Accessibility (WCAG 2.1 AA)

- Visible focus: not applicable: the frame is a container and holds no interactive surface of its own; focusable content composed into it keeps its own `focus-visible:ring-2 focus-visible:ring-(--ring-color)` ring.
- Keyboard map: none: the frame is not focusable and traps nothing; `Tab` order is decided entirely by the slotted content.
- ARIA: the hatch texture and the four corner squares are decorative and carry `aria-hidden="true"`; the root adds no role, so the slotted content's semantics reach the accessibility tree unchanged.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): the rules and marks are non-informational decoration, and the slotted content owns its own contrast.
- `motion-reduce:transition-none motion-reduce:transform-none`, not applicable, the component is static.
- Touch target ≥40×40 px, not applicable, no interactive control.

## Examples

- Default
- Hatch: the `hatch` texture on (mutually-exclusive boolean state of the `hatch` prop)
- BordersX, BordersY, BordersList, BordersNone: one example per `borders` form other than the default `all`: the start and end rules of a column, the two dividing rules of a full-bleed band, an explicit list of sides for a grid cell, and no rules inside a grid that draws them.
- MarksTop, MarksStart, MarksCorner, MarksList, MarksNone: one example per `marks` form other than the default `all`: the top pair a stack needs, the start pair of a row, a single corner, an explicit list of corners, and no marks.
- Flush: a vertical stack, the second frame flushed against the first (justified: a shared edge is invisible on a single frame, and the example is what proves the rule is drawn once)
- FlushStart: a horizontal row, the second frame flushed on its start side (justified: it proves `flush` works on the horizontal axis too)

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
