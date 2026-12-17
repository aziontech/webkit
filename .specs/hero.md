---
name: hero
category: marketing
structure: composition
status: implemented
spec_version: 9
checksum: 2e04f08e01d6584ab62af4e53a55c0b03514488fc6330525a49adf5392bc6c4d
created: 2026-09-22
last_updated: 2026-12-17
---

# Hero — Component Spec

## Purpose

The opening band of a page: a full-bleed section spanning the whole viewport width whose copy is centered in a capped column, optionally filling one screen and optionally carrying a decorative backdrop behind it. It is the top layer of the page language and the owner of the page's first rule: the bottom hairline every column below it hangs from. `Hero.Title` is the copy block it centers.

## When to use

- Use the Hero primitive only in a hand-built SFC that needs slots HeroSection does not offer.
- Rendering page JSON, or you need a whole band with no custom content: the section (`hero-section`). Building an SFC by hand, needing slots, or nesting inside another band: the primitive (`hero`).
- As the opening band of a marketing, hub or documentation page.
- Whenever a band must span the window while its copy stays on the page's measure.
- For any band that carries a decorative backdrop behind its content.
- With `variant="screen"` when the opening should measure exactly one viewport.

## When NOT to use

- For a marketing page opening placed from page JSON: use `hero-section` (or `hero-form-section` for a lead form).
- For the framed column of bands below the opening: use `container`.
- For one band inside that column: use `module`.
- For a section header further down the page: use `module-header`, which renders an `h2`.
- For a mid-page announcement: use `call-to-action` with `variant="announcement"`; for the closing ask: use `call-to-action`.
- For a copy-and-media pairing that is not the page opening: use `media-split`.

## Related

- `container`: the framed column below it; this band's `border-b` is that column's top edge.
- `module`: the brick stacked inside that column.
- `texture`: the backdrop the `texture` and `floorTexture` props paint, at the pitch `textureSize` and `floorTextureSize` set; reach for the `background` slot only when the layer needs more than variant, size and fade.
- `media-split`: the same copy-beside-media shape at section scale, rendering an `h2`.
- `call-to-action`: the mid-page announcement band (`variant="announcement"`) and the closing ask.

## Best practices

- One `Hero` per page. It owns the `h1` through `Hero.Title`, and a second breaks the document outline.
- Pass `variant="screen"` for an opening band that should measure one screen, and declare the sticky bar's height as `--hero-banner-offset` so the band still measures exactly one screen beneath it.
- Put the backdrop in the `background` slot rather than on the band's own class: the slot renders beneath the content layer and is already marked decorative.
- Turn `padded` off when the slotted content owns its block rhythm; the inline inset is not optional, because it is the band inset every band below also applies: the content column is the same box a `Container` of the same `maxWidth` draws (its frame line is the page boundary the bar above the band also reads), and the copy starts `--spacing-xl` inside it, on the same edge as a `Module` title and body below.
- Set the band's air with `size`, never with a padded wrapper around the copy: `large` is the opening a page leads with, and the rhythm is the same above and below so the copy and the media sit on the band's vertical centre.
- Keep `titleHighlight` to the opening phrase of the headline: it is the same sentence, only painted differently.
- Put the calls to action in `Hero.Title`'s `actions` slot; it stacks them full-width on narrow screens, which is what makes a hero button a comfortable thumb target.
- Set `mediaAlign="end"` when the media should close on the same vertical line as the frames below the band; leave it `center` when the media is a self-contained object that reads best balanced in its column.
- Reach for `floorTexture` rather than wiring a texture into the `bottom` slot by hand: the window is a fixed cell, so the band already carries the ink and the horizontal falloff fitted to it, and a hand-fitted copy of that drifts.
- Leave the `media` slot out entirely rather than filling it with decoration: a band with one column and a strong statement beats one with a stock image.

## Usage

```vue
<script setup>
  import Hero from '@aziontech/ui/hero'
  import Button from '@aziontech/ui/button'
</script>

<template>
  <Hero
    variant="screen"
    max-width="site"
    texture="dots"
    texture-fade="bottom"
  >
    <Hero.Title
      align="center"
      eyebrow="Edge platform"
      title-highlight="Build anything."
      title="Run it everywhere."
      description="Ship applications, security and observability from one platform."
    >
      <template #actions>
        <Button label="Start for free" />
        <Button
          variant="outline"
          label="Talk to sales"
        />
      </template>
    </Hero.Title>
  </Hero>
</template>
```

The standalone imports stay available and are the tree-shaking path: `@aziontech/ui/hero-root` for the band alone, `@aziontech/ui/hero-title` for the copy block alone.

## Props

| Prop               | Type             | Default    | Required | JSDoc                                                                                                                                                                  |
| ------------------ | ---------------- | ---------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `variant`          | `HeroVariant`    | `'band'`   | false    | Height of the band; `screen` fills one viewport minus `--hero-banner-offset`.                                                                                          |
| `maxWidth`         | `HeroWidth`      | `'7xl'`    | false    | Width the inner column is capped at; `site` is the marketing measure, `full` keeps only the inset.                                                                     |
| `bordered`         | `boolean`        | `true`     | false    | Draw the band's bottom rule, which is the top edge of whatever follows it.                                                                                             |
| `padded`           | `boolean`        | `true`     | false    | Apply the band's own vertical rhythm. The inline inset is always applied.                                                                                              |
| `size`             | `HeroSize`       | `'medium'` | false    | Vertical rhythm the band applies when `padded`, equal above and below; `large` is the opening a page leads with.                                                       |
| `texture`          | `TextureVariant` | `'none'`   | false    | Paint this texture behind the band's content; `none` leaves the backdrop to the `background` slot.                                                                     |
| `textureSize`      | `TextureSize`    | `'medium'` | false    | Pitch of the tiling the `texture` prop paints — how far apart its cells sit.                                                                                           |
| `textureFade`      | `TextureFade`    | `'none'`   | false    | Fade applied to the layer the `texture` prop paints.                                                                                                                   |
| `floorTexture`     | `TextureVariant` | `'none'`   | false    | Paint this texture standing on the band's floor, filling the `bottom` window under the brand strip.                                                                    |
| `floorTextureSize` | `TextureSize`    | `'medium'` | false    | Pitch of the tiling the `floorTexture` prop paints — how far apart its cells sit.                                                                                      |
| `align`            | `HeroAlign`      | `'center'` | false    | Where the content column sits vertically when the band fills a screen (`start` is the top, `end` the bottom).                                                          |
| `mediaAlign`       | `HeroMediaAlign` | `'center'` | false    | Where the `media` slot sits in its column: `center` balances it in the column, `end` sets its end edge on the container boundary, past the inline inset, from `md` up. |
| `offset`           | `string`         | `''`       | false    | Height of the fixed chrome above the band, subtracted from the viewport when `variant` is `screen`; any CSS length.                                                    |
| `bottomHeight`     | `string`         | `''`       | false    | Height of the window under the content, where the brand strip and the floor texture stand; a CSS length, never a percentage (it collapses the window).                                                             |
| `marquee`          | `boolean`        | `false`    | false    | Stand the brand marquee on the band's floor, under the `bottom` window.                                                                                                |
| `marqueeMarks`     | `string[]`       | `[]`       | false    | Registry names of the marks the marquee shows, in order.                                                                                                               |
| `marqueeLabel`     | `string`         | `''`       | false    | Eyebrow above the brand marquee, stating the claim the marks make.                                                                                                     |

## Events

| _none_ | — | — |

## Slots

| Slot         | Scope | Notes                                                                                                                                                                                                                                                                                                                                                                            |
| ------------ | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `default`    | —     | The band's copy, centered in the capped column above the backdrop; usually one `Hero.Title`.                                                                                                                                                                                                                                                                                     |
| `media`      | —     | Screenshot, diagram or form set beside the copy from `md` up. When filled, the content column becomes two equal halves from `md` up and the copy keeps the leading one; the `Hero.Title` `maxWidth` caps the copy inside its half.                                                                                                                                               |
| `background` | —     | Decorative backdrop rendered full-bleed beneath the content; marked `aria-hidden`.                                                                                                                                                                                                                                                                                               |
| `top`        | —     | Decorative asset window overlaying the band's top edge; clips its child, which may be larger than the window and offset inside it. It claims no space, so content still centres on the band.                                                                                                                                                                                     |
| `bottom`     | —     | Asset window standing on the band's floor; clips its child, which may be larger than the window and offset inside it. It is real content, so it **reserves its height** and `align` centres the copy in what is left. It shares the floor with the `marquee` strip, which stands under it. `floorTexture` fills this same window when the asset is one of the system's textures. |

## Sub-components

The root `Hero` owns the band: the full-bleed section, the capped column, the bottom rule, the backdrop and asset windows, and the one-screen height. `Hero.Title` owns the copy block placed in its default slot. There is no shared state between them: the band is a layout shell and the copy block is self-contained, so nothing is provided or injected and the consumer wires nothing. Member names mirror this component's anatomy; the band has no `data-state="open|closed"`, so it has no `Trigger` or `Content`.

- `hero-title/hero-title.vue`: the page's leading statement: overline, `h1` with an optionally accented opening phrase, supporting paragraph and the actions row. Renders a `header`, so it carries the band's document outline.
  - Props: `title` (`string`, required): headline of the page, rendered as the page's `h1`; `titleHighlight` (`string`, `''`): opening phrase of the headline, painted in the brand accent, reading as one sentence with `title`; `description` (`string`, `''`): supporting sentence under the headline, overridden by the default slot, running to the block's own width and set one step further from the headline than the rest of the block; `eyebrow` (`string`, `''`): short uppercase overline rendered above the headline, always closed by the blinking cursor, wrapping to the block's width instead of overflowing it; `eyebrowPrefix` (`HeroTitleEyebrowPrefix` = `'' | '//' | '<>' | '</>'`, `''`): mark set before the eyebrow label, empty renders the label alone; `align` (`HeroTitleAlign` = `'start' | 'center'`, `'start'`): where the whole block aligns, at every width. `mobileAlign` (`HeroTitleAlign`, `undefined`): where the whole block aligns below `md` only, where a band with `media` stacks the copy above it; unset, it follows `align`. `size` (`HeroTitleSize` = `'medium' | 'large'`, `'medium'`): headline scale, medium steps one rung below large. `maxWidth` (`HeroTitleWidth` = `'lg' | 'xl' | '2xl' | '3xl' | '4xl'`, `'4xl'`): width the whole block (headline, paragraph and actions) is capped at; beside a `media` slot the block is capped inside its half of the band. `sticky` (`boolean`, `false`): keep the block pinned beneath the fixed chrome while the column beside it scrolls, from the large breakpoint up.
  - Events: _none_.
  - Slots: `default`: description body, replacing the `description` prop when provided; `actions`: the page's leading calls to action, stacked full-width while the title's container is narrower than `@2xs` (300 px, so a 390 px phone keeps the row and a 320 px one stacks) and laid out in a row from it.

## States

- Visual states: `default`
- `data-variant` carries the band's height mode (`band` or `screen`)
- `data-width` carries the resolved width key
- `data-bordered` present when the bottom rule is drawn
- `data-padded` present when the band applies its own vertical rhythm
- `data-size` carries the rhythm key (`medium` or `large`); it takes effect only with `data-padded`, and the same step applies above and below the content, so the copy and the media sit on the band's vertical centre
- `data-media` present when the `media` slot is filled and the content column is split into two equal halves from `md` up, the copy leading and the media trailing; stacked below `md`
- `data-media-align` carries where the `media` slot sits in its column (`center` or `end`); it takes effect only with `data-media`. With `end`, from `md` up, the media cell extends through the end-side inline inset so its end edge lands on the container boundary (the same line the frames of the section below draw) and media narrower than the cell is set against that edge. Stacked below `md`, the media keeps the inset
- `data-align` carries where the content column sits vertically in a `screen` band. The column takes the band's leftover height, (`start`, `center` or `end`), so `center` is the centre of the space actually available: a `bottom` asset reserves its height and the copy centres above it, while a `top` asset overlays and claims none
- The band is an `isolate` stacking context, so its layer order never leaks into the page. Layer tokens set that order: `--hero-banner-z-background` (0), `--hero-banner-z-top` / `--hero-banner-z-bottom` (1), `--hero-banner-z-content` (10)
- Each asset window clips its slotted child, so an asset larger than the band shows only the part the window frames. Custom properties place it: `--hero-banner-top-height` / `--hero-banner-bottom-height` size the window, and `--hero-banner-top-x` / `-y`, `--hero-banner-bottom-x` / `-y`, `--hero-banner-background-x` / `-y` move the asset inside it
- Texture behind text only: the backdrop (`data-slot="hero-backdrop"`, under the `texture` prop and the `background` slot) spans the content and the floor by default, so dots run under a console window or a command in the `bottom` window. When a window holds content marked `data-plain-ground` (a chart, `FlowDiagram`, `StatTile`, `Tracker` or a page-JSON content scene) outside an opaque `data-opaque` ground, the backdrop keeps clear of it: with the mark in the `bottom` window (`data-slot="hero-bottom"`) it stops at that window's top edge, so the dots stay behind the copy and end above the diagram; with the mark in the `top` window (`data-slot="hero-top"`) or the `media` cell (`data-slot="hero-media"`), which share the content's area, the band draws no backdrop at all. The floor texture drops itself beside the same mark (see `texture`)
- The backdrop sets `--texture-fade-lead: transparent`, so a `top` / `bottom` fade on the `texture` layer (or on a `texture` in the `background` slot) ramps in from zero at its leading edge as well as fading out: the opening band sits under the site header, and the texture must clear it. Outside a hero the same fades stay single
- `data-floor` present when `floorTexture` paints the floor window. The window then takes a fluid default height (`clamp(9rem, 30dvh, 34rem)`) so a `screen` band still measures one screen on a laptop and caps at the design's field where there is room; with no floor texture it stays `auto` and is sized by its slotted child. Below `md`, when the brand `marquee` stands under the floor, the default drops to `clamp(4rem, 12dvh, 8rem)` so the customer proof is not pushed below the first screen of a phone. `--hero-banner-bottom-height` (or `bottomHeight`) overrides either; it is a length (`clamp(8rem, 22dvh, 16rem)`), never a percentage, which resolves against the band's own auto height and collapses the window onto its content, and `--hero-banner-floor-ink` (0.6) sets how strongly the texture reads
- The floor holds the `bottom` window and the `marquee` strip in one block, so a single ground covers both: `--hero-banner-floor-bg` (transparent by default) paints it, which is how a design plinths the floor a shade off the band's own canvas
- The `marquee` strip stands on `--bg-canvas` edge to edge, so a `texture` backdrop or `background` slot never shows through the marks; a `--hero-banner-floor-bg` plinth replaces that ground so the floor still reads as one block
- `marquee` loads the strip on demand, so a band without one pulls in neither the strip nor its mark registry
- `marqueeLabel` names what the strip is evidence of; left empty the marks stand alone, which is the right register when the band's copy has already said it

## Motion & Animations

_none_

## Tokens

| Region                             | Token (TOKENS.md)                                                                                                                                    |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| band fill                          | `var(--bg-canvas)`                                                                                                                                   |
| band floor ground                  | `var(--hero-banner-floor-bg, transparent)` — set by the consumer                                                                                     |
| floor strip ground                 | `var(--hero-banner-floor-bg, var(--bg-canvas))`                                                                                                      |
| floor strip rhythm                 | `var(--spacing-xl)`                                                                                                                                  |
| floor texture ink                  | `var(--hero-banner-floor-ink, 0.6)`                                                                                                                  |
| band rule                          | `var(--border-default)`                                                                                                                              |
| band inset                         | `var(--spacing-xl)`, the inset of every framed band                                                                                                  |
| band rhythm (`size` medium)        | `var(--spacing-2xl)`                                                                                                                                 |
| band rhythm (`size` large)         | `calc(var(--spacing-2xl) * 2)`                                                                                                                       |
| media column gap                   | `var(--spacing-xl)` from `md` up, `var(--spacing-2xl)` stacked                                                                                       |
| media end bleed (`mediaAlign` end) | `var(--spacing-xl)`                                                                                                                                  |
| copy block rhythm                  | `var(--spacing-md)`                                                                                                                                  |
| headline                           | `.text-heading-3xl` (`size` large) or `.text-heading-2xl` (`size` medium, about 30px on a phone), `var(--text-default)`                              |
| accent phrase                      | `var(--primary)` text with a 30% `--primary` glow (`hero-title__highlight`; AA large text in dark, owner-accepted exception in light, EB-2) |
| description                        | `.text-body-lg`, `var(--text-muted)`                                                                                                                 |
| headline to description            | `var(--spacing-md)` gap plus `var(--spacing-md)` margin                                                                                              |
| asset window clip                  | — (geometry, set by the consumer's `--hero-banner-*` properties)                                                                                     |
| width cap                          | `var(--container-3xl)` … `var(--container-7xl)`                                                                                                      |
| content column (`maxWidth` site)   | `.layout-column-site`, the box `Container` draws at the same width                                                                                   |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: not applicable to the band, it is a container; controls composed into it keep their own `focus-visible:ring-2 focus-visible:ring-(--ring-color)` ring.
- Keyboard map: none: the band is not focusable; `Tab` order is decided entirely by the slotted content.
- ARIA: the root renders a `section` and adds no role; the backdrop and the top asset window are wrapped `aria-hidden="true"` so decoration never reaches the accessibility tree. `Hero.Title` renders a `header` holding the page's single `h1`.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): the backdrop is decoration and the slotted copy owns its own contrast against the canvas.
- `motion-reduce:transition-none motion-reduce:transform-none`, not applicable, the component is static.
- Touch target ≥40×40 px, not applicable to the band; the actions row in `Hero.Title` stacks full-width below `@2xs` (300 px) so each control clears the target.

## Examples

- Default: the `band` height, the default
- Screen: the band filling one viewport (mutually-exclusive state of the `variant` prop)
- Sizes: the `size` rhythm scale, `medium` and `large`, side by side (an ordered scale reads only as one comparison)
- Widths: composite story rendering the width keys side-by-side (justified: a cap is only legible when two are compared in one view)
- TextureDots, TextureGrid, TextureLines, TextureDither, TexturePixelate: one band per `texture` value, the dense two with their `textureFade` (justified: a texture is a multi-option axis, one card per value)
- Background: the band with a backdrop in its `background` slot (justified: the layering of backdrop beneath copy is the band's one non-obvious behaviour)
- AssetWindows: the `top` and `bottom` slots filled (justified: the clipping windows and their `--hero-banner-*` geometry cannot be read from the prop table)
- Carousel: the band with a `floorTexture` field and the brand strip on its floor (justified: the strip is a floor region the prop table cannot show, and its plinth ground is set by a custom property rather than a prop)
- Media: the band with the copy beside a media column (justified: the two-column split is a structural mode the default story cannot show)
- MediaMobileCentered: the `media` band with `Hero.Title` `mobile-align="center"` set, opened at the mobile viewport (justified: the copy only re-aligns below `md`, where the media stacks under it, so the default `Media` story cannot show it)
- Alignment: composite story rendering every `align` value (justified: a multi-option axis whose effect only exists in a `screen` band)
- PageLanguage: the band above a `container` (justified: the band's `border-b` is another component's top edge, and that handoff is the reason the band exists)
- BannerBackground, BannerTop, BannerMedia: a scene from the package's illustration library in each asset slot (`background`, `top`, `media`), one band per slot (justified: where an asset sits decides where the copy stands)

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
