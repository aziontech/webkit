---
name: hero-section
category: section
structure: monolithic
status: implemented
spec_version: 18
created: 2026-11-05
last_updated: 2026-12-22
checksum: c2904afb591b8d364ad8e52bef16311880006f47cddbb4a485949d9bf8f564b0
template: 2
---

# HeroSection — Component Spec

## Purpose

The opening band of a marketing page: the page `h1` with its overline, accent phrase, sentence and up to two actions, full width above the page column, with an optional client strip on the floor. It is a page section: the site places it from a `{ _id: 'hero-section', props }` entry and binds `props` straight onto it, and it composes `hero`, `hero-title`, `button` and `illustration`, plus `flow-diagram` and `tag` for the topology and `container`, `module`, `registration-frame`, `card-grid`, `feature-item` and `spacer` for the argument grid. `variant` picks the layout only: `center` fills a screen over a dot field with the copy centered, `title-band` is a padded band with the copy centered, `copy-beside-art` sets an illustration (or an `image`) beside the copy, sized from that illustration's own drawn bounds so it bleeds past the column edge and trims its empty top and bottom, and `copy-on-top-art` fills a screen with the copy centered over a scene in its `top` or `bottom` slot, unpadded so the scene reaches the band's edges, and draws a `FlowDiagram` topology from `levels` in the bottom window when neither slot is given, so page JSON can carry the scene as data; every layout takes the same copy, actions and client strip, and any layout can set a framed grid of arguments (`items`, three to a row, each a `FeatureItem`) under the band. The client strip's overline falls back to the locale catalog (`Proven on mission-critical workloads`).

## When to use

- Use HeroSection for every marketing page opening; pick the layout with `variant`.
- To open a home, solution, product, listing or contact page with its headline and main actions; add `items` for a grid of arguments under it, or `levels` with `variant="copy-on-top-art"` for a topology under the copy.
- Rendering page JSON, or you need a whole band with no custom content: the section (`hero-section`). Building an SFC by hand, needing slots, or nesting inside another band: the primitive (`hero`).
- Pick the layout by page type (azion.com):
  - Home and the product index page: `center` with the client marquee (`marqueeMarks`). No other page type opens with it.
  - Every product page: `title-band` with `size="large"`.
  - Compliance, Recognitions, Support, Careers and Resource Hub: `center-band`.
  - Blog: `title-band` with `size="medium"`, followed by a `small` `spacer`.
  - Any other page: `title-band`.

## When NOT to use

- When the page exists to capture a lead and the form sits above the fold: use `hero-form-section`.
- `center` with the client marquee on any page other than Home and the product index page: use `title-band` (or `center-band` on the pages listed under When to use).
- In a hand-built SFC that needs slots HeroSection does not offer: use the `hero` primitive.
- For a band inside the page column: use `module` or a sibling section.

## Related

- `hero`: the band primitive every layout is rendered with.
- `hero-title`: the headline block rendered inside it.
- `hero-form-section`: the opening band with a lead form beside the copy.
- `flow-diagram`: the diagram primitive the `levels` topology is drawn with.
- `feature-item`: the icon, heading and sentence each argument of `items` is rendered with.

## Best practices

- Use `title-band` with `size="large"` for a product page and `size="medium"` for a page whose bands start right under the headline.
- Give `illustration` and `illustrationAriaLabel` only to the `copy-beside-art` layout; the other layouts ignore them.
- A headline holds one or two lines at 1280 and 1440 px, never three (Web Design Guide SD-07). Leave `titleLength` at `short` for a headline of up to 45 characters: the `center`, `title-band` and `center-band` layouts set it on a measure derived from its length, so "Contact us" stays on one line while "Certifications and Compliance" and "Close the gap between unknown, found and fixed" both break over two balanced lines. Use `long` for 46 to 55 characters, set on the whole column in two lines. `title-band` holds up to 65 characters in two lines with either length, `copy-on-top-art` up to 45 and `copy-beside-art`, whose column shares the row with the art, up to 28. Rewrite a longer headline; count the string as rendered (the highlight, a space and the title), in each locale.
- Keep the description to two lines (SD-24): up to 160 characters on a `--container-2xl` copy column, 190 on `--container-3xl` (`titleLength: 'long'`), 220 in `title-band` and 110 in `copy-beside-art`.
- Leave `headerOffset` at its default under `SiteHeaderSection`: it takes the bar's `--layout-header-height` out of a band that fills a screen, so the band fills exactly the first screen with it. Set it empty only on a page with no header above the band; never a literal length.

## Usage

```vue
<script setup>
  import HeroSection from '@aziontech/ui/hero-section'
</script>

<template>
  <HeroSection
    variant="title-band"
    size="large"
    eyebrow="Cache"
    title="Deliver content fast, worldwide"
    description="Serve cached content close to users."
    :primary-action="{ label: 'Start for free', href: '/signup' }"
    :secondary-action="{ label: 'Docs', href: '/docs', trailing: true }"
  />
</template>
```

## Props

| Prop                    | Type                     | Default                         | Required | JSDoc                                                                                                                                                                                                                                                                                                                                                                                                     |
| ----------------------- | ------------------------ | ------------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `variant`               | `HeroSectionVariant`     | `'title-band'`                  | false    | Layout of the band: `center` fills a screen over a dot field, `title-band` is a padded band, `center-band` is a large site-wide band with the copy centered, `compact-band` is a short site-wide band with the copy at the start, `copy-beside-art` sets an illustration or an image beside the copy, `copy-on-top-art` fills a screen with the copy centered over a scene in the `top` or `bottom` slot. |
| `size`                  | `HeroSectionSize`        | `'medium'`                      | false    | Vertical rhythm of the band; `large` is the opening a product page leads with.                                                                                                                                                                                                                                                                                                                            |
| `eyebrow`               | `string`                 | `''`                            | false    | Short overline above the headline.                                                                                                                                                                                                                                                                                                                                                                        |
| `titleHighlight`        | `string`                 | `''`                            | false    | Opening words of the headline, painted in the brand accent; reads as one sentence with `title`.                                                                                                                                                                                                                                                                                                           |
| `title`                 | `string`                 | `''`                            | false    | Page headline, rendered as the page `h1`; the band renders nothing when empty.                                                                                                                                                                                                                                                                                                                            |
| `description`           | `string`                 | `''`                            | false    | Sentence under the headline.                                                                                                                                                                                                                                                                                                                                                                              |
| `primaryAction`         | `ModuleHeaderAction`     | `undefined`                     | false    | First button under the headline; `{ label, href, trailing?, target? }`. Shown only with a label and a link.                                                                                                                                                                                                                                                                                               |
| `secondaryAction`       | `ModuleHeaderAction`     | `undefined`                     | false    | Second, outlined button beside the first; `{ label, href, trailing?, target? }`. Shown only with a label and a link.                                                                                                                                                                                                                                                                                      |
| `marqueeLabel`          | `string`                 | `''`                            | false    | Eyebrow above the client marquee; empty uses the locale catalog (`Proven on mission-critical workloads`).                                                                                                                                                                                                                                                                                                 |
| `marqueeMarks`          | `string[]`               | `[]`                            | false    | Registry names of the client marks on the band floor, in order; the marquee renders only when it has marks.                                                                                                                                                                                                                                                                                               |
| `illustration`          | `string`                 | `''`                            | false    | Registry name of the illustration set beside the copy in the `copy-beside-art` layout.                                                                                                                                                                                                                                                                                                                    |
| `illustrationAriaLabel` | `string`                 | `''`                            | false    | Accessible description of the illustration.                                                                                                                                                                                                                                                                                                                                                               |
| `image`                 | `HeroSectionImage`       | `undefined`                     | false    | Image set beside the copy in the `copy-beside-art` layout when no `illustration` is given; `{ src, alt, width, height }`. A portrait image (taller than wide) is drawn at half width, centered, below `md`.                                                                                                                                                                                               |
| `eyebrowPrefix`         | `HeroTitleEyebrowPrefix` | `'//'`                          | false    | Mark set before the eyebrow (`//`, `<>`, `</>`, or empty for none); drawn only with an eyebrow.                                                                                                                                                                                                                                                                                                           |
| `anchor`                | `string`                 | `''`                            | false    | In-page id set on the band so a `#hash` link can scroll to it.                                                                                                                                                                                                                                                                                                                                            |
| `headerOffset`          | `string`                 | `'var(--layout-header-height)'` | false    | Height of the site header above the band, taken out of a band that fills a screen; defaults to the `SiteHeaderSection` bar's token, any CSS length, empty for a page with no header above it.                                                                                                                                                                                                             |
| `titleLength`           | `HeroSectionTitleLength` | `'short'`                       | false    | Length of the headline: `short` (up to 45 characters) sets it on a measure derived from its length in the centered layouts, so it breaks over two balanced lines while the sentence under it keeps the full column; `long` (46 to 55 characters) lets the headline take the whole column, still in two lines.                                                                                             |
| `plain`                 | `boolean`                | `false`                         | false    | Drops the dot texture of the `center` layout.                                                                                                                                                                                                                                                                                                                                                             |
| `levels`                | `HeroSectionLevel[]`     | `[]`                            | false    | Columns of the topology the `copy-on-top-art` layout draws under the copy when neither scene slot is given, left to right; each is `{ nodes }`, the cards top to bottom, each `{ eyebrow, icon, title, label, severity, lit? }`. A card without `title` is skipped.                                                                                                                                       |
| `items`                 | `HeroSectionItem[]`      | `[]`                            | false    | Arguments in a framed grid under the band, three to a row; each is `{ icon, title, description }`. The grid renders only when there are items.                                                                                                                                                                                                                                                            |

## Events

| _none_ | — | — |

## Slots

| Slot     | Scope | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| -------- | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `top`    | —     | A scene in the window above the copy (`ConsoleMockup`, a diagram). The design sample's hero scenes render here. A `ConsoleMockup` or console scene fills its host, so give it a host with a height.                                                                                                                                                                                                                                                                                                      |
| `bottom` | —     | A scene in the window under the copy; it enters after the copy (`animate-content-enter`, off under reduced motion) and fades at the inline edges on narrow containers. A `ConsoleMockup` or console scene placed directly in it gets a window of its own: 20rem tall, 30rem from `md`, capped at `--container-3xl` and centered. In the `center` layout the band then sizes to its content instead of filling a screen, so the scene sits right under the actions rather than at the foot of the screen. |

## States

- Visual states: `default`
- `data-variant` mirrors the `variant` prop and drives the hero's height, width, backdrop and the copy alignment
- `data-title-measure="narrow"` on the root when the headline is set on the derived measure (`titleLength: 'short'` in the `center`, `title-band` and `center-band` layouts); the root then carries `--hero-section-title-chars`, the length of the rendered headline (highlight, a space and the title), and the headline caps at `min(100%, max(--container-lg, chars × 0.4ch + 3ch))`: a little over half its own length, never under the site's 552 px headline measure, so `text-wrap: balance` sets a headline of a few words (up to about 20 characters) on one line and any longer one in two even lines, capped at the copy column, while the description keeps the column
- Copy column: `--container-2xl` in `center`, `center-band`, `compact-band` and `copy-on-top-art` (`--container-3xl` with `titleLength: 'long'`, which `copy-on-top-art` ignores), `--container-4xl` in `title-band`, `--container-xl` in `copy-beside-art`. At 1280 and 1440 px the headline (`text-heading-3xl`, 56 px) holds two lines up to 45 characters on `--container-2xl`, 55 on `--container-3xl`, 65 on `--container-4xl` and 28 beside the art; the description (`text-body-lg`) holds two lines up to 160, 190, 220 and 110 characters
- Empty: when `title` is empty the band renders nothing but its root
- The client strip renders only when `marqueeMarks` has marks; each action renders only with a label and a link; the art renders only in the `copy-beside-art` layout with `illustration` or `image` set (`illustration` wins when both are given)
- `copy-beside-art` art bounds: a registered illustration whose drawn area is known (the `azion-to-*` comparisons, the solution illustrations and `global-network`) takes a width, a bleed past the column's end edge and a top and bottom trim computed from where it is drawn on its canvas, set as `--hero-section-art-width`, `--hero-section-art-bleed`, `--hero-section-art-bleed-rtl`, `--hero-section-art-trim-top` and `--hero-section-art-trim-bottom` on the art box from `md` up; any other illustration keeps the default bounds (161.45 % wide, 35.73 % bleed, no trim); an `image` fills the media column. Below `md` the art takes the column width
- `data-orientation="portrait"` on an `image` taller than it is wide
- Copy air: in `copy-on-top-art` the copy keeps `--spacing-2xl` above and below it, so it never touches the band's top edge or the scene when the content is taller than the screen
- Topology: in `copy-on-top-art` with no `top` or `bottom` slot, `levels` draws a `FlowDiagram` in the bottom window, one column per level and one card per node with a title; a level left with no card is dropped, and with none left the window is not drawn. A lit node carries `data-lit` and a brand glow, accent at its start and primary at its end, mirrored in right-to-left and tighter in the stacked phone diagram, so it fades before the diagram's edge. Other layouts ignore `levels`, and a slotted scene wins over it
- Dots behind text only: the `center` dot field stays behind the copy; a diagram, chart or stat in the `top` or `bottom` scene (or a page-JSON content scene, which `SitePage` marks `data-plain-ground`) gets no dots under it, because `hero` stops its backdrop above a marked `bottom` window and drops it for a marked `top` window. A console window, illustration or globe scene keeps the dots under it
- Argument grid: `items` renders a framed three-column `CardGrid` of `FeatureItem`s (headings at level 2) inside a site-wide `Container` under the hero, closed by a hatched `Spacer`; only with a title and at least one item

## Motion & Animations

- `animate-content-enter` with `[--content-enter-delay:var(--transition-duration-fast-02)]` on the `bottom` scene window, so the scene settles in after the copy; `motion-reduce:animate-none` on the same class string.
- `transition-colors duration-moderate-01 ease-productive-entrance` on each topology card's border (hover and focus inside); `motion-reduce:transition-none` on the same class string.

## Tokens

| Region               | Token (TOKENS.md)                                                                                                                                        |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| anchor scroll offset | `var(--spacing-2xl)`                                                                                                                                     |
| topology card        | `var(--bg-surface)`, `var(--border-default)`, `var(--border-strong)` on hover, `var(--primary)` on the lit card, `var(--shadow-xs)`, `var(--shape-card)` |
| topology card text   | `var(--text-muted)`, `var(--text-default)`                                                                                                               |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: owned by `button`.
- Keyboard map: `Tab` moves through the actions; the client strip is not focusable.
- ARIA: the hero `<section>` is named by the full headline (`aria-label`); the headline is the page `h1`; the illustration is named by `illustrationAriaLabel`, decorative when empty; an `image` carries its `alt`. The topology cards are static text (eyebrow, title, status tag), not focusable; each argument heading is an `h2` under the page `h1`. A button whose `target` is `_blank` is named by its label followed by the locale's `common.newTab` words, so it says it opens a new tab.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): owned by `hero-title` and `button`.
- `motion-reduce:transition-none motion-reduce:transform-none`: the band adds no motion; the client strip stops under reduced motion in `marquee`.
- Touch target: the large buttons are at least 24 × 24 px with a fine pointer and 44 × 44 px on a coarse pointer.

## Internationalization

| Key                         | English source                       | Override prop  |
| --------------------------- | ------------------------------------ | -------------- |
| `heroSection.carouselLabel` | Proven on mission-critical workloads | `marqueeLabel` |

- Formatting: none; every other text is a prop from the page JSON.

## Right-to-left

- Layout: logical utilities only; in `copy-beside-art` the art bleeds past the end edge (`-me-`) and moves to the start side under `dir="rtl"`. The drawing does not mirror (a picture edge), so its bounds are physical: under `dir="rtl"` the bleed is `--hero-section-art-bleed-rtl`, worked out from the drawing's left edge, so the drawn area still ends on the column's end edge and its empty side, never its content, faces the copy.
- Icons: the action chevrons mirror with `button`; illustrations, images and client marks are not mirrored.
- Keyboard: no arrow-key handling.
- User data: none.

## Responsive

- Container queries: the `bottom` scene window reads its container (`@max-2xl` fades its inline edges); the layouts switch at viewport breakpoints.
- Topology: in a scene window narrower than 42rem the `levels` topology draws as a vertical rail (columns top to bottom), so no card is cut by the screen edge; from 42rem it is the row, 40rem wide, and `var(--container-3xl)` from 56rem. Both layouts are in the server HTML and a container query shows one, so nothing shifts on load.
- Narrow (below `md`): in `copy-beside-art` the copy centres and stacks over the art, which takes the column width with no bleed or trim; a portrait image takes half the width, centered.
- Touch: the large buttons extend to 44 × 44 px on a coarse pointer; nothing depends on hover.
- Headline measure: set in `ch` of the headline's own type, so it scales with `text-heading-3xl` at every breakpoint; the two-line budget is checked at 1280 and 1440 px (`hero-headline-lines` suite) and only reported at phone widths, where most headlines wrap further.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; the art bleed applies from `md` only and is clipped by the hero.

## Performance

- Bundle budget: the `.size-limit.json` entry `hero-section` (entry chunk only: each illustration, the `levels` topology and the `items` grid are their own async chunks, loaded only when drawn), 14.8 KB gzip.
- Runtime budget: none: static; the art bounds are computed once per illustration name.
- Heavy parts: the illustration loads on demand through `illustration`; the `FlowDiagram` topology and the argument grid are async internal parts (`parts/`); images decode asynchronously. The `image` is the page's first paint, so it carries `fetchpriority="high"` and loads eagerly.

## Examples

- Default: `variant="title-band"` at `size="large"`.
- Center: `variant="center"`, the screen-filling opening over the dot field.
- CenterBand: `variant="center-band"`, the large site-wide band.
- CompactBand: `variant="compact-band"`, the short site-wide band with a long title.
- CopyBesideArt: `variant="copy-beside-art"`, an illustration beside the copy. One card per variant, because each layout is a different opening a reader copies.
- CopyOnTopArt: `variant="copy-on-top-art"`, the copy over a scene in the bottom window.
- Sizes: composite story rendering `medium` and `large` side by side, justified because `size` is an ordered scale.
- WithBottomScene: justification: the `bottom` slot on a band layout (a console scene under a `center-band`) is a part no other example shows.
- Image: justification: `image` is a part no other example shows (an image beside the copy instead of an illustration, with a custom `eyebrowPrefix`).
- Topology: justification: `levels` is a part no other example shows (the `copy-on-top-art` scene drawn from data).
- Arguments: justification: `items` is a part no other example shows (the argument grid under the band).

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
