---
name: doc-previous-next
category: docs
structure: monolithic
status: implemented
spec_version: 5
checksum: bb9b59c663ac9ea206a278fc0b9c1f6e271b994084b2201d0860bb5c8a8ae9ff
created: 2026-08-22
last_updated: 2026-12-18
---

# DocPreviousNext — Component Spec

## Purpose

The previous / next pair that closes a documentation page. Each side is a link carrying an eyebrow and the destination's title; a side with no neighbour leaves its half of the row empty, so the remaining link stays anchored to its own edge rather than drifting to the centre.

## When to use

- Use DocPreviousNext only at the foot of a documentation page to link the previous and next documents.
- At the foot of a page that sits in a reading order: a guide, a tutorial, a numbered series.
- Whenever "what do I read next" has a single obvious answer in each direction.

## When NOT to use

- To page through a data set: that is `Pagination`, which walks pages of rows and owns a page number. This links two neighbouring documents and knows nothing about a total.
- On a page with no reading order (a reference index, a landing page): a next link that points somewhere arbitrary is worse than none.

## Related

- `Pagination`: the data counterpart; numbered pages over a collection, not two named documents.
- `DocTableOfContents`: navigation _within_ the page, where this is navigation _between_ pages.

## Best practices

- Pass the destination's real title, not "Next page". The title is what tells the reader whether they want to go.
- Leave a side `null` at the ends of a series rather than looping around.
- Handle `navigate` when the app routes client-side; the anchor's `href` is what makes the link real for everyone else.

## Usage

```vue
<script setup>
  import DocPreviousNext from '@aziontech/ui/doc-previous-next'
</script>

<template>
  <DocPreviousNext
    :previous="{ label: 'Deploy an application', href: '/docs/deploy' }"
    :next="{ label: 'Bind a domain', href: '/docs/domains' }"
    @navigate="(event, page) => router.push(page.href)"
  />
</template>
```

## Props

| Prop            | Type                          | Default | Required | JSDoc                                                                       |
| --------------- | ----------------------------- | ------- | -------- | --------------------------------------------------------------------------- |
| `previous`      | `DocPreviousNextLink \| null` | `null`  | false    | The page before this one.                                                   |
| `next`          | `DocPreviousNextLink \| null` | `null`  | false    | The page after this one.                                                    |
| `previousLabel` | `string`                      | `''`    | false    | Eyebrow over the previous link. Empty uses the locale catalog (`Previous`). |
| `nextLabel`     | `string`                      | `''`    | false    | Eyebrow over the next link. Empty uses the locale catalog (`Next`).         |

`DocPreviousNextLink`: `{ label: string; href: string }`, `label` is the destination page title shown on the link.

## Events

| Event      | Payload                                          | Notes                                                                                                                |
| ---------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| `navigate` | `(event: MouseEvent, page: DocPreviousNextLink)` | Fired when either neighbour is activated; `page` is the side that was clicked. Event first, per `event-payloads.md`. |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`, `hover` (the chevron travels outward), `focus-visible`
- One side absent renders an empty placeholder so the other stays edge-anchored; there is no `data-*` state, because the component holds none
- At every width the two links share one row in two equal columns, Previous on the start edge and Next on the end edge; a long title wraps inside its column. Each eyebrow lines up with its chevron on the outer edge, and the chevrons sit on the page's content edges.

## Motion & Animations

| Trigger              | Animation / Transition                                                                | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| -------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| hover on either side | `transition-transform duration-moderate-01 ease-productive-entrance` on the chevron | inline (matches catalog)                               | `motion-reduce:transition-none` |

## Tokens

| Region                | Token (TOKENS.md)                                                |
| --------------------- | ---------------------------------------------------------------- |
| typography (eyebrow)  | `.text-label-sm`                                                 |
| typography (title)    | `.text-label-md`                                                 |
| text (title, chevron) | `var(--text-default)`                                            |
| text (eyebrow)        | `var(--text-muted)`                                              |
| shape                 | `var(--shape-control)`                                           |
| spacing               | `var(--spacing-md)` / `var(--spacing-xs)` / `var(--spacing-2xs)` |
| ring                  | `var(--ring-color)`                                              |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ring-color)` on each link.
- Keyboard map: `Tab` reaches each present side; `Enter` follows it. Nothing else: the component owns no keyboard model of its own.
- ARIA: the root is a `nav` labelled "Page navigation", so a screen reader announces it as a landmark distinct from the page's own nav. That name is **overridable** by passing `aria-label`: two nav landmarks may not share an accessible name (axe `landmark-unique`), so a page carrying two paginations must distinguish them. Each link's accessible name is its eyebrow plus the destination title; the chevrons are decorative (`aria-hidden`).
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons).
- Touch target: each side is a padded block, comfortably over 40×40 px.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: the previous/next chevrons mirror (`rtl:-scale-x-100`) and their hover nudges point away from the label (`rtl:` flips the `translate-x`).
- Keyboard: no horizontal arrow-key logic.
- User data: none.

## Examples

- Default: both neighbours present.
- FirstPage: next only; the link stays anchored to its own edge instead of centring.
- LastPage: previous only, anchored to the start edge. Justified in writing here because that edge-anchoring is the component's one layout decision.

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
