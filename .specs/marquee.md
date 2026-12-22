---
name: marquee
category: marketing
structure: monolithic
status: implemented
spec_version: 8
checksum: bfa5ae24fef992bb50ed64fc24eb4deff832414a3a4ed439ec5b697c3152e423
created: 2026-09-23
last_updated: 2026-12-22
---

# Marquee — Component Spec

## Purpose

An endlessly looping row of brand marks: the trust strip that names the companies running on the platform, and the stack strip that names the frameworks and clouds a workload already uses. The marks come from the package's own registry and are drawn in one ink (the one exception is a brand that forbids recolouring, Datadog, which keeps its own colours), so a strip reads as a list rather than as a dozen competing palettes. The same strip can instead print short claims, each with an optional leading icon, for the benefits line that floors a closing band. Its loop (the travelling track, the duplicate copy hidden from assistive technology, hover/focus pause and the pause control) is an internal part shared with `recognition-marquee-section` and `photo-marquee-section`.

## When to use

- Use Marquee for a decorative moving strip of brand marks.
- Under a hero, to name the companies a product already serves ("Trusted by mission-critical workloads").
- To state compatibility as a list of framework, cloud and tooling marks ("Your Stack, Your Way").
- Whenever the set of marks is longer than the row that holds it and no single mark has to be read.
- To run a handful of short benefits ("Deploy to 330+ cities instantly") along the floor of a closing band, where each claim restates what the band above already argues.

## When NOT to use

- When every mark must be seen: use `logo-wall`, which wraps into a grid and never moves.
- When the reader chooses how far to go through browsable content: use `carousel`, which is user-driven and never advances on its own.
- For a mark a reader must act on, such as a partner directory: the strip is decorative motion, so put linked marks in a `logo-wall`.
- For one mark in its own right (a header lockup, a client story card): use `brand`.

## Related

- `logo-wall`: the static, wrapping grid of consumer-supplied marks; reach for the strip only when the wall would be too long.
- `carousel`: the user-driven snap scroller; this one moves on its own and holds no essential content.
- `brand`: the Azion lockup, for the product's own mark rather than a third party's.
- `eyebrow`: renders the `label` above the row.

## Best practices

- Name marks from the registry rather than passing artwork: the registry is what keeps one company's mark identical on every surface, and a name with no entry still renders as its own wordmark so a strip is never incomplete. Splunk, Google BigQuery, Amazon S3 and Kinesis, Rust and Datadog are registered marks, shipped with their owners' consent; Datadog keeps its own colours (its purple file on a light theme, its white file on a dark one), because its owner forbids recolouring. The G2 Leader and High Performer badges are recognitions: until their badge files ship, the row writes their proper names (`g2-leader` → G2 Leader) in the same fallback type, never the raw id.
- Let `duration` derive itself. The component holds speed constant rather than duration (two seconds per mark, six per item, since a claim is read and a mark is not), so an eleven-mark strip and a thirty-mark strip advance at the same rate; pass a number only to slow one deliberately.
- Keep `label` to the claim the row makes, not to a heading: the strip sits under a hero, and a second heading competes with the one above it.
- The strip has one scale, the scale of the Azion site's logo row: marks are 24 px tall at their own width, one fixed gap apart. It is proof under a claim, never the loudest thing on the page, so there is no larger size.
- Keep each `items` label to a short clause with no punctuation to end it, and give every item the same kind of icon; the row repeats, so a claim is read as one of a run, never on its own.
- Never put a call to action, a price or anything else a reader needs inside a strip. It scrolls away, and under `prefers-reduced-motion` it becomes a wrapped grid instead.

## Usage

```vue
<script setup>
  import Marquee from '@aziontech/ui/marquee'
</script>

<template>
  <Marquee
    label="Trusted by mission-critical workloads"
    aria-label="Companies running on Azion"
    :marks="['itau', 'magalu', 'netshoes', 'caixa', 'agibank', 'gpa']"
  />
</template>
```

## Props

| Prop        | Type                | Default   | Required | JSDoc                                                                                                                                                                                        |
| ----------- | ------------------- | --------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `variant`   | `'plain' \| 'band'` | `'plain'` | false    | Whether the strip paints its own ground; `band` fills it with the page canvas so a textured hero cannot show through the marks, and the floor still reads continuous with the band above it. |
| `marks`     | `string[]`          | `[]`      | false    | Registry names of the marks rendered in the row, in order; an unregistered name renders as its own typographic wordmark so the row stays complete.                                           |
| `items`     | `MarqueeItem[]`     | `[]`      | false    | Short claims printed in the row instead of marks, each with its label and an optional leading icon class; when set, `marks` is not rendered.                                                 |
| `label`     | `string`            | `''`      | false    | Eyebrow above the row, stating the claim the marks make.                                                                                                                                     |
| `duration`  | `number`            | `0`       | false    | Seconds for one full pass; left at `0` it is derived from the number of marks, or of items, so every strip moves at one speed.                                                               |
| `ariaLabel` | `string`            | `''`      | false    | Accessible name for the row of marks, announced instead of an unnamed list; left empty, the eyebrow names the row.                                                                           |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: every mark rests at 70% opacity and lifts to full on `hover`; an item is real text and rests at full ink
- `data-content` is `items` when `items` is set and `marks` otherwise; in `items` mode the cells size to their text, the row gap widens to `--spacing-2xl` (never under twice `--spacing-xl`, so a phone keeps room between claims)
- `data-variant` mirrors the `variant` prop; `band` paints the page canvas and the strip's own vertical rhythm so nothing behind it shows through while the fill still matches the band it floors, `plain` leaves it transparent over whatever it sits on
- `data-duplicate` marks every `aria-hidden` copy after the first: the copies the loop translates into place, and the ones hidden outright under reduced motion
- Short rows: the row repeats until half the track is at least as wide as the strip, so a strip with few marks never shows an empty run; the pass lengthens with each repeat so the speed stays the same; the strip never takes its width from its own track (inline-size containment) and the row repeats at most 12 times, so a host that sizes to its content (an auto grid column, a fit-content box) cannot feed the track's width back into the repeats
- Empty: when `marks` and `items` are both empty the row and its `label` render nothing and `band` paints no ground or padding (`data-empty` on the root), so a page with no marks to name shows no empty band
- Reduced motion: the track stops and wraps into a centred static grid, with the duplicate rows removed, so every mark stays reachable; below `sm` a row of marks lays out on two equal columns, so the marks never fall into uneven pairs
- Artwork is drawn once: each registered mark renders a single time as an SVG `symbol` in a hidden, `aria-hidden` drawing (`data-slot="marquee-symbols"`), and every cell of every copy is a small `svg` with a `use` reference to it, so a repeated strip costs one node per cell instead of the mark's whole drawing; the track holds its loop (`data-loading`) until each mark's box is measured

## Motion & Animations

| Trigger           | Animation / Transition                                         | Token (see `contributing/docs/TOKENS.md` § Animations)                                                 | Reduced-motion fallback                                         |
| ----------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| always (the loop) | `animate-brand-marquee`                                        | semantic (59s default · linear infinite; the track overrides `animation-duration` from its mark count) | `motion-reduce:animate-none` (the row wraps into a static grid) |
| hover on a mark   | `transition-opacity duration-fast-02 ease-productive-entrance` | inline (matches catalog)                                                                               | `motion-reduce:transition-none`                                 |

## Tokens

| Region                            | Token (TOKENS.md)                                                                         |
| --------------------------------- | ----------------------------------------------------------------------------------------- |
| typography (fallback wordmark)    | `.text-heading-xs`, medium weight, so a typed mark matches the drawn marks' visual height |
| typography (item label)           | `.text-body-sm`                                                                           |
| spacing (item row gap)            | `max(var(--spacing-2xl), calc(var(--spacing-xl) * 2))`                                    |
| spacing (item icon ↔ label)       | `var(--spacing-xs)`                                                                       |
| ink (mark)                        | `var(--text-default)` at 70% opacity, full on hover                                       |
| spacing (label ↔ row)             | `var(--spacing-xl)`                                                                       |
| spacing (row gap)                 | `var(--spacing-10)`, cells sized to the mark                                              |
| spacing (reduced-motion grid gap) | `var(--spacing-md)`                                                                       |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: no mark is a focusable target; the one tab stop is the pause control (an `IconButton`, which owns its ring). When `MarqueeLoop` runs with `reduced="scroll"` (the photo and recognition bands), its strip is a focusable region whose ring is drawn on a layer above the strip, so the edge fade and the cards never hide it. The loop still pauses on `:focus-within`, so anything a consumer places over it stays still while it is reached.
- Keyboard map: no arrow-key model, this is a list, not a composite widget; `Tab` reaches the pause control and `Enter` / `Space` toggles it.
- ARIA: the row is a `<ul>` of `<li>` named by `ariaLabel` when set, or else by the eyebrow (`label`) through `aria-labelledby`; every copy after the first carries `aria-hidden="true"` so a screen reader hears each mark once. Each drawn mark carries its name as visually hidden text next to its `aria-hidden` artwork (a `title` alone is not read in browse mode), and keeps the `title` as its tooltip. In `items` mode the labels are the row's text and each icon is `aria-hidden`.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): marks are drawn in `var(--text-default)` at 70%, which WCAG 1.4.11 exempts as a logotype; the typographic fallback is real text and clears the minimum in both themes at that strength. Item labels are real text drawn at full `var(--text-default)`, so their contrast is the ground's to meet, and a strip placed on anything but the canvas or a surface must keep the labels at body size or larger.
- `motion-reduce:animate-none` on the track and `motion-reduce:transition-none` on the mark hover. WCAG 2.2.2 applies: the loop is longer than five seconds, so a visible outlined `IconButton` at the strip's end pauses it ("Pause scrolling") and resumes it ("Resume scrolling") for touch and screen-reader users (`data-paused` on the track holds `animation-play-state`); it also pauses on hover and on focus-within, and stops outright under `prefers-reduced-motion`, where the control is hidden.
- Touch target: marks are not interactive targets; the pause control is the composed `IconButton`.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Motion: the marquee runs toward the start edge in both directions: under `dir="rtl"` the track starts offset (`rtl:translate-x-1/2`) and the animation runs reversed; `motion-reduce` stops it in both.
- Keyboard: no horizontal arrow-key logic.
- User data: none.

## Internationalization

| Key                      | English source     | Override prop |
| ------------------------ | ------------------ | ------------- |
| `common.pauseScrolling`  | `Pause scrolling`  | —             |
| `common.resumeScrolling` | `Resume scrolling` | —             |

- Marks and item labels are content passed through props.

## Examples

- Default: the `plain` variant, client marks under an eyebrow
- Band: `variant="band"` on the floor of a textured band (justified: the band ground only reads over a texture, which the Default does not draw)
- Fallback: a row mixing registered names with unregistered ones (justified: the typographic wordmark is a rendered state no prop can reach, and it is what lets a page name a company whose artwork has not landed)
- Frameworks: the stack strip rather than the client strip (justified: the two registries are the component's whole reason for existing, and no arg on the Default example shows that a framework mark resolves the same way a client mark does)
- Integrations: the Data Stream connectors, every one a registered mark, Datadog in its own colours (justified: the consented partner marks and the one mark that keeps its colours are a registry population no other example shows, and they must read as a complete row)
- Benefits: `items` instead of `marks` (justified: the claim row is a different cell shape, and no arg on the Default example reaches it without also swapping `marks`)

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
