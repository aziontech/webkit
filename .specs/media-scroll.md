---
name: media-scroll
category: marketing
structure: monolithic
status: implemented
spec_version: 7
checksum: 46ba149f6418c5eee57092780de999a372fc8a3a26f8258e6bd011af0ce6db8f
created: 2026-09-25
last_updated: 2026-12-22
---

# MediaScroll — Component Spec

## Purpose

A band that pins to the viewport and is read by scrolling through it: a stack of claims on one side, one piece of media on the other, and the scroll position (not a pointer) deciding which claim is open. Each claim expands in turn while the ones already read collapse and stack above it, so the column keeps one height and the reader always sees where they are in the run. The media beside it is replaced, not dimmed: the outgoing scene leaves and the incoming one mounts, so a scene that animates plays its entrance every time it is reached.

## When to use

- Use MediaScroll (primitive) for claims that open one by one as the reader scrolls past pinned media.
- For a sequence of claims a reader should take in one at a time, each with a medium worth looking at: five ways a platform is used, each with the file you would actually write.
- When the media is the payload and the copy is the caption: a code sample, a console shot, an official scene.
- As the one band on a page that rewards scrolling slowly, placed where a reader has already committed to the page.

## When NOT to use

- For peer claims a reader should be able to jump between at will: use `media-tabs`, which selects on hover, click and a timer without taking the scroll.
- For one claim beside one picture: use `media-split`.
- For questions and answers, or any run longer than about six items: use `faq`. A pinned band holds the page for its whole run, and a long run holds it too long.
- On a page that is already a single short screen: there is no scroll to spend.
- For the product-page walkthrough placed from page JSON: use `feature-scroll-section`.

## Related

- `media-tabs`: the pointer-driven sibling. Same two-column anatomy; the selection moves on hover, click and a timer, and the band does not pin.
- `media-split`: one claim, one medium, no selection and no pin.
- `code-block`: the medium this band most often holds, one sample per claim.
- `illustration`: the official scene a claim's `media` slot otherwise holds.
- `module-header`: the heading above the band; this component carries no title of its own.

## Best practices

- Keep the run to three to six claims. The band holds the page for `dwell` of a screen per claim, and a reader who cannot see the end of it reads it as a page that will not let go.
- Write each claim to stand alone. A reader can land mid-band from a deep link or a focus jump, so no claim may depend on the one above it.
- Keep a title to one line. The collapsed rows set the column's height, and a title that wraps changes it for every claim at once.
- Keep a description to two or three lines. Only the open claim shows one, and a long one pushes the stack past the pinned frame.
- Give every claim a medium. The frame holds one at a time and mounts it fresh, so a claim with nothing to show reads as a band that broke rather than one that is quiet.
- Use media of the same shape. The frame does not resize between claims, and a scene that changes the frame's height un-pins the band mid-read.
- Set `--media-scroll-top` to the height of any sticky header above the band, or the first claim opens underneath it. Set it on a wrapper around the band rather than on the band's own tag: custom properties inherit, and the band is not a style seam.
- Leave `showProgress` on. It is the only thing telling a reader how much of the pin is left.
- Raise `dwell` for claims that carry code a reader must actually read; lower it for scenes that are grasped at a glance.

## Usage

```vue
<script setup>
  import CodeBlock from '@aziontech/ui/code-block'
  import MediaScroll from '@aziontech/ui/media-scroll'

  const samples = [
    {
      label: 'azion.config.js',
      value: 'build',
      language: 'javascript',
      fileName: 'azion.config.js',
      code: "import { defineConfig } from 'azion'\n\nexport default defineConfig({ build: { preset: 'typescript' } })"
    }
  ]
</script>

<template>
  <div class="[--media-scroll-top:3.5rem]">
    <MediaScroll
      :items="[
        {
          title: 'Automated deployment via Git or CLI',
          description:
            'Push to a branch or run one command; the platform builds the project and puts the result in every location.'
        },
        {
          title: 'Infrastructure as code with Terraform',
          description:
            'Declare workloads, rules and domains in the provider and apply them the same way as the rest of your estate.'
        }
      ]"
    >
      <template #media>
        <CodeBlock
          :tabs="samples"
          show-line-numbers
        />
      </template>
    </MediaScroll>
  </div>
</template>
```

## Props

| Prop           | Type                             | Default    | Required | JSDoc                                                                                                                                  |
| -------------- | -------------------------------- | ---------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `items`        | `MediaScrollItem[]`              | `[]`       | false    | The claims, in reading order; each item is a title, the sentence that opens with it, and the image shown while it is open.             |
| `size`         | `'small' \| 'medium' \| 'large'` | `'medium'` | false    | Height the open claim is held to, and so the height of the whole stack beside the media.                                               |
| `dwell`        | `number`                         | `0.7`      | false    | Screen-heights of scrolling each claim holds while the band is pinned; the band's total scroll is one screen plus this much per claim. |
| `showProgress` | `boolean`                        | `true`     | false    | Fills a hairline along the open claim's bottom edge as its share of the scroll is spent.                                               |

## Events

| Event                 | Payload  | Notes                                                                                                                                                                                 |
| --------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `active-index-change` | `number` | The open claim changed; the payload is the index now open. Fires on the scroll that moved it, on a reader selecting a claim, and with `0` when the list shrinks below the open claim. |

## Slots

| Slot       | Scope                                                       | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ---------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `media`    | `{ item: MediaScrollItem, index: number, active: boolean }` | The claim's medium; replaces the image built from the item's own source. From `lg` up every claim's medium is mounted once in the media frame and kept, and `active` says which one shows, so a medium replays its entrance when `active` turns on (a scene's `active`, a code block's `animateLines`) and focus inside it is never dropped when the open claim changes. Below `lg` every claim is open, so `active` is `true` for all of them. Its root fills the media frame's width (and never its height), so a scene sizes to the cell instead of keeping its phone size. |
| `actions`  | `{ item: MediaScrollItem, index: number, active: boolean }` | The claim's own controls, pinned to the bottom edge of the open claim. From `lg` up they show only while the claim is open and are `inert` while it is collapsed, so they leave the tab order the moment the claim closes and join it the moment it opens; below `lg` every claim is open and carries its own, with `active` `true`. Nothing renders when the slot is empty.                                                                                                                                                                                                   |
| `backdrop` | —                                                           | Fills the media frame behind every claim's medium, from `lg` up. Mounted once and never swapped, so a texture or an animated surface placed here holds still while the media change over it. Nothing renders when the slot is empty.                                                                                                                                                                                                                                                                                                                                           |

## States

- Visual states: `default`, `hover`, `focus-visible` on each claim's title control
- `data-active` marks the open claim; it holds the plain text tone and shows its description
- `data-completed` marks every claim already read; they collapse to their title and rest at the muted text tone (`--text-muted`, never faded with opacity, so the title keeps its contrast), stacked above the open one
- `data-size` carries the size token, which is what sets the open claim's height and so the stack's height
- `data-progress` is present on the root while `showProgress` is on
- The media frame shows exactly one medium: every claim's medium stays mounted, stacked in the frame, and only the open claim's is opaque; the others are transparent and `inert`, so they take no pointer, no focus and no place in the accessibility tree
- Below `lg` each claim carries its own medium inside its row; the server renders those in-row copies too (CSS hides them from `lg`), and once mounted from `lg` up they leave the document, so only the pinned frame's media stay mounted, one per claim
- The backdrop is not part of the medium: it stays mounted across every change, under the medium that is leaving and the one arriving
- A claim's description is held to `var(--container-sm)` so the measure stays short however wide the column is
- Below `lg` the band does not pin: every claim is open, each with its own medium under it, and nothing moves
- Empty: when `items` is empty the band renders nothing

## Motion & Animations

| Trigger                                                                                       | Animation / Transition                                                                                                          | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| a claim opens or collapses as the scroll moves                                                | `transition-all duration-moderate-01 ease-productive-entrance`                                                                  | inline (catalog duration + easing)                     | `motion-reduce:transition-none` |
| a claim dims as it is read past                                                               | `transition-colors duration-moderate-01 ease-out`                                                                               | inline (matches catalog)                               | `motion-reduce:transition-none` |
| the open claim's description arrives, after its title                                         | `transition duration-moderate-02 ease-productive-entrance [transition-delay:var(--transition-duration-fast-02)]` while open     | inline (catalog duration + easing)                     | `motion-reduce:transition-none` |
| the open claim's actions arrive, after its description                                        | `transition duration-moderate-02 ease-productive-entrance [transition-delay:var(--transition-duration-moderate-02)]` while open | inline (catalog duration + easing)                     | `motion-reduce:transition-none` |
| the medium for the newly open claim fades in, and the one for the claim just closed fades out | `transition-opacity duration-moderate-01 ease-in-out` on `data-active`                                                          | inline (catalog duration + easing)                     | `motion-reduce:transition-none` |

## Tokens

| Region                           | Token (TOKENS.md)       |
| -------------------------------- | ----------------------- |
| typography (claim title)         | `.text-heading-md`      |
| typography (claim description)   | `.text-body-md`         |
| surface                          | `var(--bg-surface)`     |
| canvas (media frame)             | `var(--bg-canvas)`      |
| text (open claim)                | `var(--text-default)`   |
| text (read / unread claim)       | `var(--text-muted)`     |
| border (band rules and the seam) | `var(--border-default)` |
| progress hairline                | `var(--primary)`        |
| spacing.x                        | `var(--spacing-xl)`     |
| spacing.y                        | `var(--spacing-md)`     |
| ring                             | `var(--ring-color)`     |

## Theme gaps

_none_

## Accessibility (WCAG 2.1 AA)

- Visible focus: the theme utility `focus-ring-offset` (the `--ring-color` ring, offset from the canvas) on every claim's title control
- Keyboard map: `Tab` reaches each claim's title control in reading order; focusing or activating one opens that claim at once and scrolls the band to its share of the scroll, so a keyboard reader moves the band exactly as a pointer reader does, and the next `Tab` reaches the claim's actions without waiting for the scroll to settle, then the controls inside the claim's own medium (a code sample's copy button), then the next claim's title. `Shift+Tab` walks the same order back: from a claim's title it opens the claim before it and lands on the last control of that claim's medium. Every claim's medium is reached this way, although the media frame comes after the whole list in the document; the closed claims' media are `inert`, so `Tab` never lands in a medium that is not showing. There is no key that scrolls the page other than the reader's own: the band never takes the scroll it is given. Below `lg` the claims stack open and nothing pins, so each title renders as plain heading text with no control, and `Tab` skips it.
- ARIA: the claim list is an `<ol>` (the run is ordered); the open claim's control carries `aria-current="true"`; the progress hairline is `aria-hidden="true"`
- Every claim's description stays in the accessibility tree while collapsed (clipped, never `display: none`), so the whole run is readable without scrolling through it
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons), including the muted tone a read claim rests at
- `motion-reduce:transition-none` / `motion-reduce:animate-none` on every animated state; the pin itself is not motion and stays
- Touch target: each claim's control spans its whole row

## Examples

- Default
- Sizes: composite story rendering every `size` value.

The band is read by scrolling, and an example preview is short, so the docs page shows the band's resting state (first claim open) rather than its full run; the example file is what a consumer pastes. No extra example demonstrates the scroll; the frame route (`/frame/example/media-scroll/<file>`) shows it full height.

## Constraints — DO NOT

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
