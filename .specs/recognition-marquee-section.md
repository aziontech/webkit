---
name: recognition-marquee-section
category: section
structure: monolithic
status: implemented
spec_version: 9
created: 2026-11-04
last_updated: 2026-12-22
checksum: 8615b02cb5c7c844c0fb3d07d4a662eda6fae4141e855482ed4e0ff333dda521
template: 2
---

# RecognitionMarqueeSection — Component Spec

## Purpose

The analyst-recognition band: a section title over a framed strip of signed quotes (one per report, marked by the firm's logo) that scrolls continuously and pauses on hover, on focus or from its pause control; the loop is the one `marquee` runs on. It is a page section: the site places it from a `{ _id: 'recognition-marquee-section', props }` entry and binds `props` straight onto it, and it composes `module`, `module-header`, `registration-frame`, `quote`, `tag` and `button`.

## When to use

- Use RecognitionMarqueeSection only for a looping row of analyst or press quotes.
- To list analyst reports and awards on a page that needs third-party proof.

## When NOT to use

- For office photos: use `photo-marquee-section`.
- For customer quotes: use `client-quotes-section`.

## Related

- `quote`: the signed card each recognition renders with.
- `photo-marquee-section`: the sibling strip of pictures with the same loop.

## Best practices

- Five to eight items; the loop needs enough width to read as continuous.
- Give an item a `tag` only to say what kind of proof it is (a ranking, an award), and an `action` only when the report has a page to read.
- Leave `duration` at `0` to let the strip pace itself (twelve seconds per item).
- Take each firm's logo from the Recognitions group, the analyst firms and review sites of the kit: `import { recognition } from '@aziontech/ui/assets/recognition-registry'`, then `logo` and `logoLight` from `recognition('gigaom')`, or import one file such as `@aziontech/ui/assets/gigaom-extended-color.svg`. The group is for the Azion team (Marketing › Recognitions) and stays out of the public Brand marks gallery; the G2 Leader and High Performer badge files are not in it yet, so sign a G2 recognition with the G2 logo.

## Usage

```vue
<script setup>
  import RecognitionMarqueeSection from '@aziontech/ui/recognition-marquee-section'
</script>

<template>
  <RecognitionMarqueeSection
    eyebrow="Analysts"
    title="Recognized as a market leader"
    aria-label="Analyst recognitions"
    :items="[
      {
        text: 'Named a Leader and Fast Mover.',
        reportName: 'GigaOm Radar for Full-Stack Edge Deployments',
        date: 'May 2026',
        firmName: 'GigaOm',
        logo: '/logos/gigaom-reversed.svg',
        logoLight: '/logos/gigaom-color.svg'
      },
      {
        text: 'Recognized as a Leader in CDN.',
        reportName: 'G2 Reports',
        date: 'March 2026',
        firmName: 'G2',
        logo: '/logos/g2.svg',
        tag: 'Recognition',
        action: { label: 'Read the report', href: 'https://example.com/g2-reports', trailing: true }
      }
    ]"
  />
</template>
```

## Props

| Prop        | Type                              | Default | Required | JSDoc                                                                                                                                                                                                                                                                                                                         |
| ----------- | --------------------------------- | ------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `eyebrow`   | `string`                          | `''`    | false    | Eyebrow above the section title.                                                                                                                                                                                                                                                                                              |
| `title`     | `string`                          | `''`    | false    | Headline of the band, rendered by the section title as its `h2`; the band renders no header when empty.                                                                                                                                                                                                                       |
| `ariaLabel` | `string`                          | `''`    | false    | Accessible name of the scrolling region.                                                                                                                                                                                                                                                                                      |
| `duration`  | `number`                          | `0`     | false    | Seconds one loop of the strip takes; `0` paces it at twelve seconds per item.                                                                                                                                                                                                                                                 |
| `items`     | `RecognitionMarqueeSectionItem[]` | `[]`    | false    | The recognitions, in order; each is `{ text, reportName, date?, firmName, logo, logoLight?, tag?, action? }` where `logo` is the firm's mark on the dark theme and `logoLight` the one on the light theme, `tag` a short label over the card and `action` `{ label, href, trailing?, target? }` a link under the attribution. |
| `anchor`    | `string`                          | `''`    | false    | In-page id set on the band so a `#hash` link can scroll to it.                                                                                                                                                                                                                                                                |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`, paused while the strip is hovered or holds focus, or while its pause control is pressed (the track carries `data-paused`)
- Empty: when `items` is empty the band renders nothing
- An item with a `tag` draws an accent `Tag` over its quote; an item with an `action` draws a ghost link button under the attribution (a trailing chevron when `trailing`)
- The list repeats, at least once, until the strip is covered, so a short row loops without a gap; every duplicate is `inert` and hidden under reduced motion, where the region scrolls by hand instead

## Motion & Animations

| Trigger                        | Animation / Transition                                          | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback                                            |
| ------------------------------ | --------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------ |
| continuous scroll of the strip | the brand marquee of the internal loop it shares with `marquee` | semantic (brand-marquee)                               | reduced motion stops it (the region becomes a horizontal scroller) |

## Tokens

| Region                | Token (TOKENS.md)       |
| --------------------- | ----------------------- |
| card fill             | `var(--bg-surface)`     |
| card inset            | `var(--spacing-xl)`     |
| tag to quote gap      | `var(--spacing-md)`     |
| card width            | `var(--container-md)`   |
| focus ring            | `var(--ring-color)`     |
| frame rules and marks | `var(--border-default)` |
| anchor scroll offset  | `var(--spacing-2xl)`    |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: the scrolling region is focusable; its 2px `--ring-color` ring is drawn inset on a layer above the strip (the loop's frame shows it while the region is `:focus-visible`), so the quote cards and the edge fade never cover it.
- Keyboard map: `Tab` reaches the region, which pauses the loop, then each item's action link (focus inside the strip keeps it paused), then the pause control (`Enter` / `Space` toggles it, WCAG 2.2.2); under reduced motion the control is hidden and arrow keys scroll the region.
- ARIA: the band is a `<section>` named by its title (`aria-label`); the strip is a `region` named by `ariaLabel`; the second copy of the list is `inert`, so assistive technology skips it and none of its action links takes focus; an action with `target: '_blank'` says it opens a new tab in its accessible name; each firm mark carries `firmName` as `alt`; each recognition is a `blockquote` signed by its report and date.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): owned by `quote` on `var(--bg-surface)`.
- `motion-reduce:animate-none` on the strip; the duplicate list is hidden so nothing moves and nothing repeats.
- Touch target: not applicable beyond the focusable region.

## Internationalization

No built-in strings: every visible and announced text is a prop from the page JSON.

- Formatting: none.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Motion: under `dir="rtl"` the marquee track starts offset (`rtl:translate-x-1/2`) and the animation runs reversed; `motion-reduce` stops it in both.
- Keyboard: no horizontal arrow-key logic.
- User data: none.

## Responsive

- Container queries: none: the strip is a fixed-height row that loops horizontally.
- Narrow (below `sm`): each card is 85 % of the viewport wide, capped at `--container-md`.
- Touch: the strip is one focusable region; hover pauses the loop on a pointer device and focus pauses it on any device.
- Reflow: the strip clips inside its frame, so the page never scrolls horizontally at 320 px and 200 % zoom.

## Performance

- Bundle budget: 23.5 KB gzip, the `.size-limit.json` entry `recognition-marquee-section` (the shared marquee loop with its pause control and its locale strings, and the `Tag` and `Button` of an item's tag and action).
- Runtime budget: one CSS animation on the compositor; no script runs per frame.
- Heavy parts: none; images decode asynchronously.

## Examples

- Default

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
