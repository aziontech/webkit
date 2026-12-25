---
name: feature-tiles-section
category: section
structure: monolithic
status: implemented
spec_version: 6
created: 2026-11-04
last_updated: 2026-12-17
checksum: ceeaba93d3e6a0aab527fc41b22d3ba3b2ea24e3503ee03c4f5c993d0b5206d5
---

# FeatureTilesSection — Component Spec

## Purpose

The reasons band of a marketing page: an optional centered section title over a frame grid of media tiles, each a picture above a short heading and a sentence: a product visual (a `console-mockup` widget, the product's console UI drawn from real components, which plays its beat while the pointer is over its tile) or a registry illustration. It is a page section: the site places it from a `{ _id: 'feature-tiles-section', props }` entry and binds `props` straight onto it, and it composes `module`, `module-header`, `registration-frame`, `card-grid`, `media-tile`, `console-mockup` and `illustration`. Illustrations are deprecated, so a new tile takes a `widget`. `variant` picks the layout only: `artwork` is four columns with marks on every corner, `illustrated` is three columns with marks on the bottom rule; the tiles keep the same shape in both.

## When to use

- Use FeatureTilesSection for a static set of picture tiles.
- To state three or four reasons to buy, each with a picture, under a product or pricing argument.

## When NOT to use

- For linked use cases or a grid of claims without pictures: use `capability-grid-section`.
- For a scroll-driven walkthrough with one screen per feature: use `feature-scroll-section`.

## Related

- `media-tile`: the picture-over-copy cell each tile is rendered with.
- `feature-widgets-section`: the sibling band whose cells carry an action each.

## Best practices

- Match the tile count to the variant: four tiles for `artwork`, three for `illustrated`.
- Give a tile its picture as `widget`, a `ConsoleMockup` name (a product fragment reads best at the tile's size); `illustration`, a name of the illustration registry, is the deprecated fallback. A tile without either renders without a picture. `scale` sizes the illustration in its frame and does not apply to a widget.
- Leave `title` empty to drop the header when the band sits under a hero that already states it; set `anchor` when a link above scrolls to the band.

## Usage

```vue
<script setup>
  import FeatureTilesSection from '@aziontech/ui/feature-tiles-section'
</script>

<template>
  <FeatureTilesSection
    variant="artwork"
    eyebrow="Why Azion"
    title="From commit to live traffic, on one platform"
    description="Build, ship, and run an application on the same platform that serves it."
    :tiles="[
      {
        illustration: 'branches',
        title: 'Build at AI speed.',
        description: 'Go from commit to a live URL in minutes.'
      },
      {
        illustration: 'personal-tokens',
        title: 'Secure by default.',
        description: 'Every workload runs in its own isolated environment.'
      }
    ]"
  />
</template>
```

## Props

| Prop          | Type                         | Default     | Required | JSDoc                                                                                                                                                                                                                                                                                                             |
| ------------- | ---------------------------- | ----------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `variant`     | `FeatureTilesSectionVariant` | `'artwork'` | false    | Layout of the grid: `artwork` is four columns with marks on every corner, `illustrated` three columns with marks on the bottom rule.                                                                                                                                                                              |
| `anchor`      | `string`                     | `''`        | false    | In-page id set on the band so a `#hash` link can scroll to it.                                                                                                                                                                                                                                                    |
| `eyebrow`     | `string`                     | `''`        | false    | Eyebrow above the section title.                                                                                                                                                                                                                                                                                  |
| `title`       | `string`                     | `''`        | false    | Headline of the band, rendered by the centered section title as its `h2`; the band renders no header when empty.                                                                                                                                                                                                  |
| `description` | `string`                     | `''`        | false    | Supporting sentence under the headline.                                                                                                                                                                                                                                                                           |
| `tiles`       | `FeatureTilesSectionTile[]`  | `[]`        | false    | The tiles rendered as frame cells, in order; each is `{ title, description, widget?, illustration?, scale? }` where `widget` is a `ConsoleMockup` name drawn above the caption, `illustration` a registry name drawn fluid above the caption when there is no widget, and `scale` the illustration's media scale. |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`
- `data-variant` mirrors the `variant` prop and drives the column count and the frame marks
- Empty: when `tiles` is empty the band renders nothing, not the header, not the frame
- The header renders only when `title` is set
- Media precedence per tile: `widget`, then `illustration`; a tile with neither renders without media. In the `artwork` layout the picture is drawn in a 170:128 frame at the tile's width
- A widget plays its beat while the pointer is over its tile (`hover`), and shows its finished state on touch and under reduced motion (owned by `console-mockup`); it draws no collaborator cursor (`cursor` off), so the tile reads as the product screen

## Motion & Animations

_none_ of its own: a tile's widget plays the beat `console-mockup` owns, with that component's reduced-motion fallback.

## Tokens

| Region                | Token (TOKENS.md)       |
| --------------------- | ----------------------- |
| cell fill             | `var(--bg-canvas)`      |
| frame rules and marks | `var(--border-default)` |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: nothing in the band is interactive.
- Keyboard map: none.
- ARIA: the band is a `<section>` named by its title (`aria-label`) when one is set; the headline is the section title's `h2` and each tile's heading is `media-tile`'s; illustrations are decorative and named by the tile's heading; a widget is an inert, `aria-hidden` picture of the console, so the tile's heading and sentence carry its meaning.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): owned by `module-header` and `media-tile`.
- `motion-reduce:transition-none motion-reduce:transform-none`: the band adds no motion; a widget's beat belongs to `console-mockup`, which holds its finished state under reduced motion.
- Touch target: not applicable, nothing is interactive.

## Examples

- Default: `variant="artwork"`, the header over two picture tiles.
- Illustrated: `variant="illustrated"`, three illustration tiles with no header and an `anchor`. One card per variant, because each layout is a different band a reader copies.
- Widgets: four tiles drawn with product visuals (`widget`), the pictures new tiles take now that illustrations are deprecated (justified: `widget` is a render path the default does not reach).

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `contributing/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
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
