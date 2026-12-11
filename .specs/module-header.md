---
name: module-header
category: layout
structure: monolithic
status: implemented
spec_version: 9
checksum: 8615b151f5f0cbc7ace322dbb759a96eb6713ce946d59ed1116e4ca2327d3d2b
figma:
  url: https://www.figma.com/design/QEbHSTFDWfh4VHkBp6NWN3/Azion.com?node-id=7495-24338
  node_id: 7495:24338
created: 2026-08-11
last_updated: 2026-12-11
---

# Module Header — Component Spec

## Purpose

The framed header row that opens a page section: an optional overline, the section's `h2`, an optional description and an optional row of actions, held inside a registration frame whose bottom rule is what divides the header from the section body. `variant` picks the layout — `center` for a symmetric opener, `start` for a reading-order one, and `split` for a wide row that sets the headline against its description.

## When to use

- Use ModuleHeader as the header row of a marketing band; console pages use Subheader.
- Opening a marketing or landing page section that needs a framed header.
- Whenever the header itself should carry the rule that separates it from the content below, with no extra margin.
- For a wide band whose headline and supporting sentence should sit side by side rather than stacked — `align="split"`.

## When NOT to use

- For the page's leading band and its `h1` → use `hero` instead.
- For the top bar of an application shell → use `app-header` instead.
- For a plain framed container with arbitrary content → use `registration-frame` instead.

## Related

- `hero` — the opening band; its `Hero.Title` renders the page's `h1` at hero scale.
- `registration-frame` — the frame this component composes.
- `spacer` — the empty frame that sets the air before and after a section header; this component holds no vertical air of its own beyond its padding.
- `eyebrow` — the eyebrow treatment rendered above the headline.

## Best practices

- Leave `framed` on when the header is a brick of its own in a page column; turn it off when a band composes the header inside a frame it already draws, so the rule and the padding are not drawn twice.
- `framed` defaults to `true` here, unlike `call-to-action`, `faq` and `media-split`, where it defaults to `false`: a section title most often opens a page section as its own brick, while those components are most often composed inside a band's frame. The default stays as it is because flipping it would change every existing page; pass `framed` explicitly when composing.

- Keep one `module-header` per section, and let it own the section's `h2` so the page keeps one document outline. `size` changes the headline's step on the type scale, never its heading level — a page with a `large` and a `small` header still reads as two `h2`s.
- Leave `size` at `medium` for an ordinary section opener. Reach for `large` only where the headline is the band's whole statement, and for `small` where the header opens a subsection inside a band that already has one.
- Write the eyebrow as one or two words: it is set uppercase and prefixed with `//`, so a sentence in it reads as noise.
- Reach for `split` when the description is long enough to earn its own column. The three columns start at `lg` (1024px); on a phone or a tablet it stacks back under the headline, because a third of a 768px band is too narrow for a headline or a sentence.
- In `split`, set `--module-header-headline-span` to `2` from the consumer's class to run the headline across the middle column too, when it would otherwise wrap to three lines; the description keeps the third column, and the default `1` leaves that column as air. `--module-header-headline-max` caps the headline's width inside its span (`none` by default), so a headline that would fit on one line across two columns still breaks into two.
- In `split`, set `descriptionWidth="wide"` when the description runs to a paragraph and would stack six or more lines in the third column alone; it then spans the middle and third columns, capped at `--container-xl` and aligned to the right edge so it ends where the narrow description ends. It takes the column a `--module-header-headline-span` of `2` would claim, so use one or the other. Outside `split` the prop has no effect.
- Put the section's CTAs in the `actions` slot rather than in the body; the slot already stacks them fluid below `sm` and aligns them with the chosen `align` above it.
- The vertical rhythm around the header belongs to the `spacer` frames on either side, not to this component.

## Usage

```vue
<script setup>
  import ModuleHeader from '@aziontech/ui/module-header'
  import Button from '@aziontech/ui/button'
</script>

<template>
  <ModuleHeader
    eyebrow="Platform"
    title="Everything runs at the edge"
    description="One platform for applications, security and observability."
  >
    <template #actions>
      <Button label="Start building" />
    </template>
  </ModuleHeader>
</template>
```

## Props

| Prop               | Type                             | Default    | Required | JSDoc                                                                                                                                                                           |
| ------------------ | -------------------------------- | ---------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`            | `string`                         | `—`        | true     | Headline of the section, rendered as the section's `h2`.                                                                                                                        |
| `description`      | `string`                         | `''`       | false    | Supporting sentence under the headline; overridden by the default slot.                                                                                                         |
| `eyebrow`          | `string`                         | `''`       | false    | Short uppercase overline rendered above the headline.                                                                                                                           |
| `align`            | `'start' \| 'center' \| 'split'` | `'center'` | false    | Layout of the header: `center` stacks and centers the copy, `start` stacks it at the start edge, `split` sets the headline and its description in two columns.                  |
| `size`             | `'small' \| 'medium' \| 'large'` | `'medium'` | false    | Step of the headline on the heading scale: `small` for a subsection inside a band, `medium` for an ordinary section opener, `large` for a band whose headline is the statement. |
| `framed`           | `boolean`                        | `true`     | false    | Draw the header's own frame and padding. Turn it off when the header is composed inside a band that already owns both.                                                          |
| `padding`          | `'small' \| 'medium'`            | `'medium'` | false    | Vertical padding of the framed header: `medium` for a section opener, `small` for a header that sits tight over its band.                                                       |
| `descriptionWidth` | `'narrow' \| 'wide'`             | `'narrow'` | false    | Width of the description in the horizontal layout: `narrow` keeps it to the third column, `wide` runs it across the middle column too.                                          |

## Events

| _none_ | — | — |

## Slots

| Slot      | Scope | Notes                                                               |
| --------- | ----- | ------------------------------------------------------------------- |
| `default` | —     | Description body; replaces the `description` prop when provided.    |
| `actions` | —     | Call-to-action row under the copy, aligned with the chosen `align`. |

## States

- Visual states: `default`
- `data-align` mirrors the `align` prop: `start` | `center` | `split`
- `data-size` mirrors the `size` prop: `small` | `medium` | `large`
- `data-framed` present when the header draws its own frame and padding
- `data-padding` mirrors the `padding` prop: `small` | `medium`
- `data-description-width` mirrors the `descriptionWidth` prop: `narrow` | `wide`

## Motion & Animations

_none_

## Tokens

| Region                                 | Token (TOKENS.md)                          |
| -------------------------------------- | ------------------------------------------ |
| typography (headline, `size="small"`)  | `.text-heading-lg`                         |
| typography (headline, `size="medium"`) | `.text-heading-xl`                         |
| typography (headline, `size="large"`)  | `.text-heading-2xl`                        |
| typography (description)               | `.text-body-lg`                            |
| headline text                          | `var(--text-default)`                      |
| description text                       | `var(--text-muted)`                        |
| spacing (copy stack)                   | `var(--spacing-lg)`                        |
| spacing (copy → actions)               | `var(--spacing-xl)`                        |
| spacing (actions gap)                  | `var(--spacing-md)`                        |
| spacing (padding)                      | `var(--spacing-xl)` / `var(--spacing-2xl)` |
| spacing (padding, `padding="small"`)   | `var(--spacing-xl)`                        |
| copy max width                         | `var(--container-2xl)`                     |

## Theme gaps

| Figma variable                            | Temporary primitive          | Follow-up                                                                                                                                                                                        |
| ----------------------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `spacing/elements/gap-elements-base` (48) | `var(--spacing-xl)`          | The theme's named spacing scale has no 48px step of its own; `--spacing-xl` resolves to 3rem at the large breakpoint. TODO: confirm whether the theme should carry the Figma element-gap family. |
| `sizing/max-width/max-w-3xl` (768)        | `var(--container-2xl)` (752) | Closest step on the theme's own container scale; no follow-up expected.                                                                                                                          |

## Accessibility (WCAG 2.1 AA)

- Visible focus: not applicable to the header itself; controls composed into the `actions` slot keep their own `focus-visible:ring-2 focus-visible:ring-(--ring-color) focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg-canvas)` ring.
- Keyboard map: none of its own — `Tab` reaches only the controls placed in the `actions` slot, in DOM order.
- ARIA: the headline is a real `h2` (the page's `h1` belongs to `Hero.Title`), so no `role` or `aria-label` is added; the frame's rules and corner marks stay `aria-hidden="true"`. In `split` the headline precedes its description in DOM order, so the reading order matches the visual one.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): headline on `var(--text-default)`, description on `var(--text-muted)`, both over the page canvas.
- `motion-reduce:transition-none motion-reduce:transform-none` — not applicable, the component is static.
- Touch target ≥40×40 px — the `actions` row stretches its children to full width below `sm`, so slotted buttons keep their own target size.

## Examples

- Default
- Alignments — composite story rendering every `align` value stacked, so the three layouts can be compared (justified: the difference between the layouts is structural)
- Sizes — composite story rendering every `size` value stacked, so the three steps of the headline scale can be compared
- WithActions — an `actions` row under the description (justified: the slot owns its own responsive layout, which no prop-driven story shows)
- DescriptionWidths — composite story rendering the horizontal layout with every `descriptionWidth` value stacked, so the two column spans can be compared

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
