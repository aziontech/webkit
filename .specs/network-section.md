---
name: network-section
category: section
structure: monolithic
template: 2
status: implemented
spec_version: 8
created: 2026-11-04
last_updated: 2026-12-07
checksum: 74b3136560aec3f4f51631178a88ea8f6e165897b994e9989db7a8f7e214981a
---

# NetworkSection — Component Spec

## Purpose

The infrastructure band of a marketing page: a tall framed panel with the world network map drawn behind a small start-aligned title, a claims eyebrow and a row of claim chips, closed by a floor of client outcomes (a quote with its highlights and, when given, the client's mark), benefits (a topic each) or stats (headline figures). It is a page section: the site places it from a `{ _id: 'network-section', props }` entry and binds `props` straight onto it, and it composes `module`, `registration-frame`, `network-map`, `module-header`, `card-grid`, `quote`, `feature-item` and `stats`. `variant` picks the floor: `outcomes` renders the quotes on one column per entry, two at least, four at most; `benefits` renders the topics on up to three columns, balanced so every row is full; `stats` renders the figures as a `stats` row. The band above is the same for those three. `globe` is the reach layout instead: a large centered title with its `description` over a stage where a dotted globe turns, only its top showing, with the `benefits` shown one at a time over it, each in its own spot on the stage; when `outcomes` are given, they close the band under the stage as the same floor of client quotes and marks the `outcomes` layout draws. The whole `globe` layout (stage, cards, pause control and the globe) is one private part, loaded in its own chunk only when `variant` is `globe`, so the other three layouts carry none of it. The globe is a canvas private to this section, with its land rows, network nodes and hub cities in the section's `lib/`. It is not `assets/spinning-globe`: that globe draws `network-map`'s data center tiers and eases to a stop as a scene, while this one is the reach art the site's design defines (an unbroken turn under a tilted, rolled axis, only its top on the stage, pulsing hub cities over a finer node field), and the design owner asked for it to live in this section alone. Its node and hub lists are the art's, not the network's figures, which the claims and the copy state.

## When to use

- To state the network's reach with figures and back it with client results, product benefits or headline figures.

## When NOT to use

- For figures alone, without the map band: use `stats-section`.
- For a logo wall with one quote: use `logo-wall-section`.

## Related

- `network-map`: the animated map behind the copy.
- `quote` / `feature-item`: the cell types of the `outcomes` and `benefits` floors.
- `stats`: the row the `stats` floor renders.
- `assets/spinning-globe`: the settling world globe of the site's scenes, drawn from `network-map`'s data center tiers; the `globe` layout draws its own reach globe instead (see Purpose).
- `article-highlight-section` / `quote-tabs`: the same autoplay with a visible pause control.

## Best practices

- Four short `claims`; they are chips, not sentences. Give a claim as `{ label, mobile: false }` to keep it to the medium breakpoint and up when the phone band has room for fewer chips.
- Two to four `outcomes`: the floor sets one column per entry, so it closes the grid; a fifth entry wraps to a second row.
- Three `benefits` (or six), each a short `title`, a `description` and a required `icon` (an Azion icon class) that leads the topic; each renders as a topic with its title as an `h3`.
- Three `benefits` on the `globe` layout, one for each spot on the stage (top start, middle end, bottom start); they rotate every `autoplayInterval` milliseconds, so keep each description to one or two sentences.
- Give the `globe` layout two to four `outcomes` to close it with the client figures and their marks under the stage, as on the `outcomes` floor; the benefits stay in the cards.
- Four `stats` on the `stats` floor, each a `value` and a `label`, with an optional `prefix` and `suffix`.
- Give the band an `anchor` when a page links to it with a `#hash`.
- Leave `logo` out of an outcome when the site shows the figure alone; the cell then renders no mark row.
- Use `logoTreatment: 'monochrome'` for a dark mark that must invert in the dark theme; leave `color` for a colour mark.

## Usage

```vue
<script setup>
  import NetworkSection from '@aziontech/ui/network-section'
</script>

<template>
  <NetworkSection
    anchor="network"
    eyebrow="Region: Earth."
    title="One distributed infrastructure without the complexity of managing, securing and scaling it"
    claims-eyebrow="Built around your users. Distributed around your data."
    :claims="[
      '100+ data centers',
      '100+ Tbps network capacity',
      '30 ms median latency',
      { label: '99.99% uptime SLA', mobile: false }
    ]"
    :outcomes="[
      {
        logo: '/logos/dafiti.svg',
        logoAlt: 'Dafiti',
        logoTreatment: 'monochrome',
        text: '86% faster load times, with a 45% cost reduction in data transfer.',
        highlights: ['86% faster load times', '45% cost reduction']
      },
      {
        logo: '/logos/renner.svg',
        logoAlt: 'Renner',
        logoTreatment: 'color',
        text: '67% saved on data transfer, even during massive traffic spikes.',
        highlights: ['67% saved']
      }
    ]"
  />
</template>
```

## Props

| Prop               | Type                                | Default      | Required | JSDoc                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ------------------ | ----------------------------------- | ------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `variant`          | `NetworkSectionVariant`             | `'outcomes'` | false    | Which layout the band takes: `outcomes` closes the map band with the client quotes, `benefits` with the benefit topics on up to three columns, `stats` with the headline figures; `globe` is the reach layout, a centered title over a turning globe with the benefits shown one at a time, closed by the outcomes floor when there are outcomes.                                                                                                                  |
| `anchor`           | `string`                            | `''`         | false    | In-page id set on the band so a `#hash` link can scroll to it.                                                                                                                                                                                                                                                                                                                                                                                                     |
| `eyebrow`          | `string`                            | `''`         | false    | Eyebrow above the headline.                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `title`            | `string`                            | `''`         | false    | Headline of the band, rendered by the small section title as its `h2` (the large centered one on the `globe` layout); the band renders nothing when empty.                                                                                                                                                                                                                                                                                                         |
| `description`      | `string`                            | `''`         | false    | Supporting sentence under the headline on the `globe` layout.                                                                                                                                                                                                                                                                                                                                                                                                      |
| `claimsEyebrow`    | `string`                            | `''`         | false    | Eyebrow-set line above the claims.                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `claims`           | `(string \| NetworkSectionClaim)[]` | `[]`         | false    | Short figures rendered as chips under the claims eyebrow, in order; each is a string or `{ label, mobile? }`, where `mobile: false` hides the chip below the medium breakpoint.                                                                                                                                                                                                                                                                                    |
| `outcomes`         | `NetworkSectionOutcome[]`           | `[]`         | false    | Client results for the `outcomes` floor, in order, one column each up to four, which also closes the `globe` layout under its stage; each is `{ logo?, logoAlt?, logoTreatment?, text, highlights? }` where `logo` is the mark URL (the cell renders no mark without it), `logoAlt` names the client, `logoTreatment` is `'monochrome'` or `'color'` (`ThirdPartyLogoTreatment` without `knockout`), and `highlights` are the phrases of `text` set in the accent. |
| `benefits`         | `NetworkSectionBenefit[]`           | `[]`         | false    | Topics for the `benefits` floor, in order, on up to three columns balanced so every row is full, and the cards the `globe` layout shows one at a time; each is `{ title, description, icon }`, rendered as a topic led by its glyph whose title is an `h3`.                                                                                                                                                                                                        |
| `stats`            | `NetworkSectionStat[]`              | `[]`         | false    | Figures for the `stats` floor, in order, rendered by `stats`; each is `{ value, label, prefix?, suffix? }`.                                                                                                                                                                                                                                                                                                                                                        |
| `autoplayInterval` | `number`                            | `4500`       | false    | Milliseconds each card stays on the `globe` layout before the next one replaces it.                                                                                                                                                                                                                                                                                                                                                                                |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`
- `data-variant` mirrors the `variant` prop and selects the layout (`outcomes`, `benefits`, `stats` or `globe`)
- Globe layout props: it draws `eyebrow`, `title`, `description`, `benefits`, `outcomes` and `autoplayInterval`, and ignores `claimsEyebrow`, `claims` and `stats`; the outcomes close the band under the stage as the `outcomes` floor, one column per entry; the other three layouts ignore `description` and `autoplayInterval`
- Globe stage: the globe enters (fades in and grows from 96 %) once a fifth of the stage is on screen, carrying `data-in-view`, and loses it when the stage leaves the screen entirely; it turns one full turn every 40 seconds while it is near the viewport, and stops off screen and under reduced motion
- Globe cards: one benefit card at a time, keyed by its title; `data-spot` (`0`, `1` or `2`, the card index modulo 3) places it from the large breakpoint up: top start, middle end, bottom at 16 % from the start; the card advances every `autoplayInterval` milliseconds while the stage is on screen, the pointer is outside it, reduced motion is off and there are two benefits or more
- Autoplay: with two benefits or more and no reduced-motion preference, `data-autoplay` is set on the stage while the rotation runs; an outlined small `IconButton` at the stage's top end ("Pause rotation" / "Resume rotation", `az-pause` / `az-play`) holds and resumes both the card rotation and the globe's turn, and `data-paused` marks the stage while the reader holds it; pointer hover over the stage or a `:focus-visible` element inside it holds the rotation too, and leaving resumes it
- One benefit: its card shows at the first spot and stays; there is no rotation and no pause control
- Globe layout with no `benefits`: the stage renders the globe alone, with no card and no pause control
- Empty: when `title` is empty the band renders nothing; when the selected floor's array is empty the band renders without a floor
- An outcome without `logo` renders its quote with no mark row
- The `benefits` floor is `card-grid`'s `balanced` layout with `columns: 3`, so three benefits fill one row and four split 2 × 2; every benefit is a `feature-item` with an `h3`, led by its `icon` glyph
- The `stats` floor is a `stats` row under a rule; `stats` picks its own column count so no cell is left empty
- Claims: a chip is `h-6` with `text-label-sm` below the small breakpoint and `h-7` with `text-label-md` from it; a claim with `mobile: false` carries `data-mobile="hidden"` and is hidden below the medium breakpoint
- Anchor: the root carries `id` = `anchor` when set, with a scroll margin so a `#hash` jump clears a sticky header
- The map renders twice: a faded world parked at the top inline end (top right, fading to the left; top left, fading to the right under `dir="rtl"`, so the unmirrored geography always faces away from the copy) from the medium breakpoint up, a centered masked world below it, framed close on the network (`scale` 3.3); both are `network-map`'s own animation

## Motion & Animations

| Trigger                          | Animation / Transition                                                                                                         | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback                                                                          |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| globe stage scrolls into view    | `transition-[opacity,scale] duration-slow-02 ease-productive-entrance` (`scale-96` → `scale-100`, `opacity-0` → `opacity-100`) | semantic                                               | `motion-reduce:transition-none motion-reduce:scale-100 motion-reduce:opacity-100`: shown at once |
| benefit card enters              | `animate-fade-in`                                                                                                              | semantic                                               | `motion-reduce:animate-none`                                                                     |
| benefit card leaves              | `animate-fade-out`                                                                                                             | semantic                                               | `motion-reduce:animate-none`; the cards also stop rotating                                       |
| globe turns, hubs pulse (canvas) | `requestAnimationFrame` drawing, one turn per 40 s                                                                             | —                                                      | one still frame, no pulse                                                                        |

## Tokens

| Region                            | Token (TOKENS.md)                                                                                |
| --------------------------------- | ------------------------------------------------------------------------------------------------ |
| typography (claims eyebrow)       | `.text-overline-md`                                                                              |
| typography (claim chip)           | `.text-label-sm`, `.text-label-md` from `sm`                                                     |
| claims eyebrow text               | `var(--text-muted)`                                                                              |
| claim text                        | `var(--text-default)`                                                                            |
| claim chip border                 | `var(--primary)`                                                                                 |
| band and cell fill                | `var(--bg-canvas)`                                                                               |
| claim chip shape                  | `var(--shape-control)`                                                                           |
| claim chip inset and gap          | `var(--spacing-xs)`, inset `var(--spacing-sm)` from `sm`                                         |
| anchor scroll offset              | `var(--spacing-2xl)`                                                                             |
| copy rhythm                       | `var(--spacing-md)`                                                                              |
| band rhythm                       | `var(--spacing-xl)`                                                                              |
| band inset                        | `var(--spacing-2xl)`                                                                             |
| claims width                      | `var(--container-sm)`                                                                            |
| headline width                    | `var(--container-lg)`                                                                            |
| globe land dots                   | `var(--text-default)`                                                                            |
| globe nodes and hubs              | `var(--primary)`                                                                                 |
| globe stage top inset, card inset | `var(--spacing-xl)`                                                                              |
| card padding                      | `var(--spacing-lg)`                                                                              |
| card inline inset                 | `var(--layout-boundary-inline)`                                                                  |
| globe title (large, centered)     | `module-header` `size="large"` `align="center"` (its own heading step and `var(--text-default)`) |
| globe description                 | `module-header`'s description (its body step, `var(--text-muted)`)                               |
| card fill (opaque)                | `var(--bg-canvas)`                                                                               |
| card frame and marks              | `registration-frame` (`var(--border-default)`)                                                   |
| card title, description and icon  | `feature-item` (its title, body and icon tokens on `var(--bg-canvas)`)                           |
| pause control                     | `icon-button` `variant="outline"` `size="small"`                                                 |
| frame rules, marks and floor rule | `var(--border-default)`                                                                          |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: nothing in the outcomes, benefits and stats layouts is interactive; on the `globe` layout the pause control carries `icon-button`'s focus ring.
- Keyboard map: none on the outcomes, benefits and stats layouts; on the `globe` layout `Tab` reaches the pause control and `Enter` / `Space` toggles it.
- ARIA: the band is a `<section>` named by its title (`aria-label`); the headline is the section title's `h2`; the claims are a real list; the maps are decorative and hidden from assistive technology by `network-map`; each outcome's mark carries the client name as `alt`; benefit topics are `h3`s; the `stats` floor is `stats`, one `figure` per stat with its label as the caption. A claim hidden below the medium breakpoint is `display: none` there, so assistive technology skips it too.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): on the `globe` layout the card is opaque `var(--bg-canvas)`, so its `feature-item` text and icon sit on the documented canvas pairs and never over the globe's dots; claims eyebrow `var(--text-muted)`, claims `var(--text-default)` on a tinted canvas; the map sits at low opacity behind the copy and never under the text column on large screens.
- `motion-reduce:transition-none motion-reduce:transform-none`: the map animation belongs to `network-map`, which carries its own reduced-motion fallback. On the `globe` layout the globe draws one still frame, its entrance shows at once and the cards stop rotating under reduced motion.
- Globe layout: the globe canvas is decorative and hidden from assistive technology. The rotating card is hidden from assistive technology too; every benefit is also rendered, in order, as a visually hidden list of topics with `h3` titles, so a screen reader reads all of them once and nothing is announced as the cards change (no live region of its own). Autoplay (WCAG 2.2.2): a visible pause control stops and resumes the rotation and the globe's turn for keyboard, touch and screen-reader users; the rotation also holds while the pointer is over the stage or keyboard focus is inside it and while the stage is off screen, and never runs under `prefers-reduced-motion: reduce`.
- Touch target ≥40×40 px: not applicable on the outcomes, benefits and stats layouts, nothing is interactive; on the `globe` layout the small `IconButton` pause control draws at 28 px and its `[data-slot=touch-target]` span grows the hit area to at least 44 × 44 px on a coarse pointer.

## Internationalization

- Every visible string arrives through props, except the pause control's accessible name on the `globe` layout, read from the shared catalog:

| Key                     | en                | Interpolation |
| ----------------------- | ----------------- | ------------- |
| `common.pauseRotation`  | `Pause rotation`  | —             |
| `common.resumeRotation` | `Resume rotation` | —             |

## Right-to-left

- Layout: logical utilities and the composed components' own mirroring, so the network map, title, chips and floor fill from the inline start.
- User text: each claim chip and the benefit card and hidden benefit list of the `globe` layout carry `dir="auto"`, so a claim or a benefit written in the other direction keeps its own; the title, description and outcome text render through `module-header` and `quote`, which follow the page direction.
- Icons: action chevrons mirror (owned by `button`).
- Globe layout: the card spots use logical insets (top start, middle end, bottom at 16 % from the start), so they mirror; the pause control sits at the stage's top end. The globe canvas is geography: it is not mirrored and its turn keeps its direction. Benefit icons are not directional and do not mirror.
- Keyboard: unchanged.

## Responsive

- Below medium the map is drawn as a strip under the copy (the full-height map column is hidden); from medium the map sits behind the copy, its fade widened between medium and large.
- The floor follows `card-grid`: outcomes take one column per entry, benefits up to three, stats the `stats` row.
- Globe layout: the stage is `clamp(16rem, 44dvh, 22rem)` tall below large and `clamp(20rem, 60dvh, 38rem)` from large; the globe radius is 42 % of the stage width below 960 px and 32 % from it, capped by the stage height, so only its top shows. Below large the card sits under the globe, full width, over an invisible stack of every benefit card in the same grid cell, so the band keeps the height of its tallest card and the page under it never jumps as the cards change; from large it floats over the stage at its spot, at most `max-w-sm` wide, and the stack is not drawn. A spot-1 card starts at 34 % of the stage and a spot-2 card is anchored to its foot, so with one- or two-sentence descriptions a card stays inside the 20rem minimum stage. The spots follow the viewport `lg` breakpoint and the radius the stage width: the band is a page section that always spans the page column, so its width tracks the viewport. The stage reflows at 320 px and at 200 % zoom with the card under the globe; touch readers pause with the control, since hover does not exist there.
- No horizontal scroll at 320 px.

## Performance

- Bundle budget: 29.8 KB for `./network-section` gzip in `.size-limit.json`, initial chunk only (the map, the floors' composed parts and the globe layout load in their own chunks; the parts the root shares with the globe layout move to a shared chunk counted here). The globe layout's chunk (the stage part, the globe part and its `lib/` data) has its own entry, `network-section-globe-stage`, at most 15 KB gzip.
- The outcomes, benefits and stats layouts run no timers or observers of their own; the map's data center pulse is `network-map`'s and stops under reduced motion.
- The globe part and its land and node data load in their own chunk, only for the `globe` layout. It draws one canvas with `requestAnimationFrame`, sized to the device pixel ratio by a `ResizeObserver`, and stops drawing while it is more than 200 px off screen and under reduced motion. The card rotation is one timer (`useAutoplayProgress`) that runs only while the stage is on screen and not held; the entrance is one `IntersectionObserver`. All of them are released on unmount.
- Extension points: the consumer `class` reaches the root; the root carries `data-slot="network-section"`, the stage `data-slot="network-section-globe-stage"` and the globe `data-slot="network-section-dotted-globe"`; `NetworkSectionProps`, `NetworkSectionVariant`, `NetworkSectionOutcome` and `NetworkSectionBenefit` are exported.

## Examples

- Default
- Benefits: use `benefits` when the band closes on what the network does for the reader rather than on client figures: three benefit topics in one row, each with its icon, under the same map, title, lead and claims.
- Stats: use `stats` to close the band with four headline figures.
- Globe (site): the reach layout as the site places it, a centered title and description over the turning globe with three benefits, between two hatched spacers; its outcomes site example closes it with four client results and their marks under the stage.
- Columns: two, three and four entries on each floor; one column per entry.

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
