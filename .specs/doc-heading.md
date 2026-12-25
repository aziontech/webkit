---
name: doc-heading
category: docs
structure: monolithic
status: implemented
spec_version: 8
template: 2
checksum: fe15445b5057ac7fd350ab0a02a796078d5ad114c4e61a5d939ec29cbf848875
created: 2026-11-11
last_updated: 2026-12-22
---

# DocHeading — Component Spec

## Purpose

A documentation section heading that is also the link to itself. The whole text links to its own `anchor` (the heading's `id`), so a reader can copy the URL to the section; a rule under the text and a chain glyph after it appear on hover and keyboard focus without taking layout. The click goes through `useHeadingNavigation`, so the page decides how to scroll; with no page it falls back to the native hash jump. MDX renderers and hand-composed pages both render headings through it, so the two authoring paths cannot drift. Inside `DocLayout`, a level 2 or 3 heading with an `anchor` registers itself (through `useHeadingOutline`) as an entry of the layout's "On this page" rail, with its rendered text and its level, once it mounts, and leaves the rail when it unmounts; the page never lists its headings anywhere else.

## When to use

- Use DocHeading only for h2/h3 inside documentation pages; a console page band uses Subheader.
- Every `h2`–`h4` on a docs page that the page rail lists.
- Section headings on a designed docs page composed in Vue.

## When NOT to use

- For the page title: use `DocPageHeader`.
- On marketing pages: use `ModuleHeader`.

## Related

- `DocTableOfContents`: the rail that points at the ids.
- `useHeadingNavigation`: the page-provided scroll handler.
- `DocProse`: skips `[data-doc-anchor]` in its link rules.

## Best practices

- Give every heading a stable, slug-like `anchor`.
- Without an `anchor` the heading renders plain text with no anchor (a link to nowhere is never drawn) and stays out of the layout's outline; a page with no outline rail (the docs home) leaves its headings unanchored.

## Usage

```vue
<script setup>
  import DocHeading from '@aziontech/ui/doc-heading'
</script>

<template>
  <DocHeading
    :level="2"
    anchor="purge-by-url"
    >Purge by URL</DocHeading
  >
</template>
```

## Props

| Prop     | Type               | Default | Required | JSDoc                                                                                                                             |
| -------- | ------------------ | ------- | -------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `level`  | `1 \| 2 \| 3 \| 4` | `2`     | false    | Heading level; drives the tag and the prose type scale.                                                                           |
| `anchor` | `string`           | `''`    | false    | In-page anchor: the heading's id, what the page rail entry and the copied URL point at. Empty renders the heading without a link. |
| `label`  | `string`           | `''`    | false    | Fallback text when the default slot is empty.                                                                                     |

## Events

| _none_ | — | — |

## Slots

| Slot      | Scope | Notes             |
| --------- | ----- | ----------------- |
| `default` | —     | The heading text. |

## States

- `data-doc-heading` mirrors `level` for the `DocProse` type scale.
- Hover and focus-visible reveal the underline and the link glyph.

## Motion & Animations

The glyph fades in with `transition-opacity duration-moderate-01`; `motion-reduce:transition-none`.

## Tokens

| Region        | Token (TOKENS.md)                     |
| ------------- | ------------------------------------- |
| underline     | `var(--border-strong)`                |
| glyph         | `var(--text-muted)`, `.text-label-md` |
| focus         | `var(--ring-color)`                   |
| scroll margin | `var(--spacing-lg)`                   |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- A real `h1`–`h4`; the link name is the heading text (the glyph is `aria-hidden`).
- Keyboard: `Tab` reaches the link, `Enter` follows it; the focus outline is visible.
- Touch target: the link answers across at least 24px of height with a mouse and 44 by 44px on a coarse pointer, through a hidden hit area; the heading does not grow.
- The glyph meets 3:1 as a non-text indicator only when shown; the text keeps the heading colour.

## Internationalization

- Built-in strings: none. Every visible string is content and arrives through props or slots, so the page supplies it in its own language.

## Right-to-left

- Layout: the glyph sits at the inline end (`ms-*`).
- Icons: `az-link` is not mirrored.
- Keyboard: unchanged.

## Responsive

- Plain inline flow, so a long heading wraps with the glyph trailing the last word.

## Performance

- Bundle budget: 1.24 KB gzip for `./doc-heading` in `.size-limit.json`.

## Examples

- Default: an `h2` with an anchor, inside `DocProse`, which owns the type scale.
- Levels: `h1` to `h4`, inside `DocProse`, so each level shows its size.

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
