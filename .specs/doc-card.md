---
name: doc-card
category: docs
structure: monolithic
status: implemented
spec_version: 4
checksum: d428ae10cf33512aa4a025e8a9d7b32de0f333f0489b834e63c40972bb38ec85
created: 2026-08-22
last_updated: 2026-12-22
---

# DocCard — Component Spec

## Purpose

One cell of the grid a documentation page scans across: a leading glyph, an optional eyebrow, the title, the copy, and an optional call-to-action row at the foot. It renders as an anchor when it has an `href` and as a plain block when it does not, so a card is either a destination or a statement: never a dead link. With the `actions` slot filled the root is a block whose title is the link, stretched over the card, so the controls sit inside the card and never inside an anchor.

## When to use

- Use DocCard only inside DocCardGroup on documentation pages; product UI uses Card.
- A grid of peer destinations: "what you can build", the product tiles a landing section opens with.
- A set of short, scannable entries whose titles carry most of the meaning.

## When NOT to use

- When each entry needs a sentence to be understood: use `DocItem` rows, one column, so every description is read at the page's own measure instead of squeezed into a cell.
- For a single call to action at the end of a page: that is a button, not a card.
- For an application surface: use `Card`, which is the console's carded surface.

## Related

- `DocCardGroup`: the frame and grid this is a cell of; a card outside one has no cell ring.
- `DocItem`: the row counterpart. A card claims a whole tile; a row claims one line.

## Best practices

- Keep the title to a noun phrase and let the copy carry the verb.
- Use `eyebrow` only when the title alone does not say who or when; it is not a category label.
- Set `link-label` when the card should close on an explicit call to action; otherwise the whole tile being the link is enough.

## Usage

```vue
<script setup>
  import DocCard from '@aziontech/ui/doc-card'
</script>

<template>
  <DocCard
    title="Applications"
    icon="az az-server"
    href="/docs/applications"
    link-label="Read the guide"
  >
    Serve and cache your application at the edge, close to the people using it.
  </DocCard>
</template>
```

## Props

| Prop        | Type                  | Default   | Required | JSDoc                                                                                                                                   |
| ----------- | --------------------- | --------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `title`     | `string`              | `''`      | false    | Card heading.                                                                                                                           |
| `eyebrow`   | `string`              | `''`      | false    | Small muted line above the title — who makes the thing, when the title does not say.                                                    |
| `icon`      | `string`              | `''`      | false    | Azion icon class for the leading glyph. Ignored when the `icon` slot is filled.                                                         |
| `href`      | `string`              | `''`      | false    | Destination; when set the whole card becomes the link.                                                                                  |
| `target`    | `'_self' \| '_blank'` | `'_self'` | false    | Where the link opens.                                                                                                                   |
| `label`     | `string`              | `''`      | false    | Fallback copy when the default slot is empty.                                                                                           |
| `linkLabel` | `string`              | `''`      | false    | Call-to-action text; when set the card closes on a link row. A linked card without it shows the link glyph alone in its top-end corner. |

## Events

| _none_ | — | — |

## Slots

| Slot      | Scope | Notes                                                                                                                                                         |
| --------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `default` | —     | Card copy.                                                                                                                                                    |
| `icon`    | —     | The leading mark, when a font glyph will not do. Replaces `icon`.                                                                                             |
| `actions` | —     | Controls at the foot of the card, such as a `CopyPromptButton`. With them the card is a block and its title is the link, stretched over the rest of the card. |

## States

- Visual states: `default`, `hover` and `focus-visible`, the last two only when the card is a link
- The root element switches on data, not on an `as` prop: an anchor when `href` is set and the `actions` slot is empty, a plain block otherwise
- `data-stretched` marks the title link that covers the card while `actions` is filled; the actions sit above it
- `data-doc-chrome` is the `DocProse` contract (prose rules stop at the card's edge)

## Motion & Animations

| Trigger                     | Animation / Transition                                               | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| --------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| hover on a linked card      | `transition-colors duration-moderate-01 ease-productive-entrance`    | inline (matches catalog)                               | `motion-reduce:transition-none` |
| hover on the trailing glyph | `transition-transform duration-moderate-02 ease-expressive-entrance` | semantic                                               | `motion-reduce:transition-none` |

## Tokens

| Region               | Token (TOKENS.md)                                                                                                                                                                                                                                                                                                                                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| typography (title)   | `.text-heading-xs`                                                                                                                                                                                                                                                                                                                                                                                                  |
| typography (copy)    | `.text-body-sm`                                                                                                                                                                                                                                                                                                                                                                                                     |
| typography (eyebrow) | `.text-overline-sm`                                                                                                                                                                                                                                                                                                                                                                                                 |
| typography (cta)     | `.text-label-md`                                                                                                                                                                                                                                                                                                                                                                                                    |
| text                 | `var(--text-default)`                                                                                                                                                                                                                                                                                                                                                                                               |
| text (eyebrow, copy) | `var(--text-muted)`                                                                                                                                                                                                                                                                                                                                                                                                 |
| link (cta)           | `var(--text-link)`                                                                                                                                                                                                                                                                                                                                                                                                  |
| surface              | `var(--bg-surface)`                                                                                                                                                                                                                                                                                                                                                                                                 |
| surface.hover        | `var(--bg-hover)`                                                                                                                                                                                                                                                                                                                                                                                                   |
| spacing              | `var(--spacing-md)` / `var(--spacing-sm)` / `var(--spacing-2xs)`                                                                                                                                                                                                                                                                                                                                                    |
| padding              | `var(--spacing-xl)` on every side: the band inset, so a card's copy starts on the same edge as the section title above it, and the same space above and below the copy. In a three- or four-column `DocCardGroup` from `lg` (where those columns start) the cell is narrow, so it pads `var(--spacing-lg)` with `var(--spacing-8)` at the inline end, which clears the corner link glyph (decision R1-N3-2, A7-170) |
| ring                 | `var(--ring-color)`                                                                                                                                                                                                                                                                                                                                                                                                 |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: a linked card takes `focus-ring-inset` on the anchor root.
- With `actions`, the title is the link (its name is the title alone) and each control is its own stop after it; focus on the title outlines the whole card in `--ring-color`.
- Keyboard map: `Tab` reaches a linked card; `Enter` follows it. A card with no `href` is not focusable and not announced as interactive.
- ARIA: the accessible name is the card's own title text, the anchor wraps the content, so nothing is duplicated into an `aria-label`. The glyph is decorative (`aria-hidden`).
- A card that leaves the documentation (absolute URL, `mailto:`, or explicit `target="_blank"`) carries `rel="noopener noreferrer"` and swaps the chevron for a diagonal arrow, so the destination change is visible and not colour-only. The arrow mirrors in right-to-left, so it points up and toward the inline end and its hover nudge moves the way it points.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons).
- Touch target: the whole tile is the hit area, comfortably over 40×40 px.
- A link that opens a new tab (`target="_blank"`) carries a visually hidden ` (opens in a new tab)` (`common.newTab`) inside its accessible name, the same words `DocMarkdown` adds to external prose links.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: the chevron mirrors; the external-link arrow does not, but its hover nudge moves toward the end edge (`rtl:group-hover:-translate-x-0.5`).
- Keyboard: no horizontal arrow-key logic.
- User data: none.

## Examples

- Default: a single linked card with a glyph, copy and a call-to-action row.
- With eyebrow: the overline above the title.
- External: an external destination with `target="_blank"`, the diagonal arrow and the new-tab announcement.
- With actions: a linked card with a `CopyPromptButton` in `actions`. Justified: the root element and the link target change with the slot.
- Without link: a card with no `href`. Justified: the root element itself changes with `href`, which the linked stories cannot show.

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
