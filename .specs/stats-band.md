---
name: stats-band
category: sections
structure: monolithic
status: implemented
spec_version: 1
created: 2026-11-04
last_updated: 2026-11-28
checksum: 918326dd8fa1662e9eb6efb978c95e9014e9450e5e921064ae33e1eb31c782a9
---
# StatsBand — Component Spec

## Purpose

The proof-by-numbers band of a marketing page: a framed row of big figures, each with its caption and optional prefix or unit, optionally opened by a section title with up to two buttons. It is a page section — the site places it from a `{ _id: 'stats-band', props }` entry and binds `props` straight onto it — and it composes `section-module`, `section-title`, `frame-box` and `big-numbers`, which owns the figures' scale and layout. The frame draws a registration mark on all four corners.

## When to use

- To state reach, scale or results in three to five figures right after a hero or a claim.
- To open a page block with a headline whose proof is the figures under it; set `title` and, when the block leads somewhere, `primaryAction`.

## When NOT to use

- For figures that need a quote or a logo beside them → use `network-section` or `logo-wall-quote`.
- For a single figure inside another band → use `big-numbers` directly.

## Related

- `big-numbers` — the figure row this band frames.
- `section-title` — the header the band renders when `title` is set.
- `network-section` — the band that pairs claims with client outcomes.

## Best practices

- Keep `value` short and the unit in `suffix`, so the figure reads at a glance.
- Three to five items; more than that and the figures stop reading as a band.
- Use the `horizontal` header with a `large` title when the headline is the statement and the figures back it up.

## Usage

```vue
<script setup>
import StatsBand from '@aziontech/webkit/stats-band'
</script>

<template>
  <StatsBand
    title="Win more deals with Azion"
    kind="horizontal"
    size="large"
    :primary-action="{ label: 'Become a partner', href: '/partners', trailing: true }"
    :items="[
      { value: '100', suffix: '+', label: 'data centers' },
      { value: '30', suffix: 'ms', label: 'median latency' },
      { value: '100', suffix: '%', label: 'availability' }
    ]"
  />
</template>
```

## Props

| Prop | Type | Default | Required | JSDoc |
|---|---|---|---|---|
| `items` | `StatsBandItem[]` | `[]` | false | The figures rendered as cells, in order; each item is `{ value, label, prefix?, suffix? }` where `value` is the figure, `label` its caption, and `prefix` / `suffix` the qualifier and unit set beside it. |
| `eyebrow` | `string` | `''` | false | Overline above the section title. |
| `title` | `string` | `''` | false | Headline of the band, rendered by the section title as its `h2`; the band renders no header when empty. |
| `description` | `string` | `''` | false | Supporting sentence under the headline. |
| `kind` | `StatsBandKind` | `'centered'` | false | Layout of the header: `centered`, `left`, or `horizontal` with the headline and description in two columns. |
| `size` | `StatsBandSize` | `'medium'` | false | Step of the section title on the heading scale. |
| `primaryAction` | `StatsBandAction` | `undefined` | false | Filled button under the section title; `{ label, href, trailing?, target? }`. |
| `secondaryAction` | `StatsBandAction` | `undefined` | false | Outlined button beside the first; `{ label, href, trailing?, target? }`. |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`, `with-header` (when `title` is set)
- Empty: when `items` is empty the band renders nothing, header included — a proof band with nothing to prove is absent from the page
- An action renders only when it has both `label` and `href`

## Motion & Animations

_none_

## Tokens

| Region | Token (DESIGN.md) |
|---|---|
| frame rules and marks | `var(--border-default)` |
| header, actions | owned by `section-title` and `button` |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
|---|---|---|
| _none_ | — | — |

## Accessibility (WCAG 2.1 AA)

- Visible focus: the actions are `button` links and carry its focus ring; nothing else is interactive.
- Keyboard map: `Tab` reaches each action, `Enter` follows it.
- ARIA: the band is a plain `div`; the headline is the section title's `h2`, and the figures' semantics (each figure paired with its caption) belong to `big-numbers`.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): owned by `big-numbers`.
- `motion-reduce:transition-none motion-reduce:transform-none` — the band adds no motion.
- Touch target ≥40×40 px — the actions are large buttons.

## Stories (Storybook)

- Default
- WithHeader — the band opened by a horizontal section title and one action

## Constraints — DO NOT

<!-- This block is injected VERBATIM into every sub-agent prompt.
     spec-validator rejects the spec if this block is missing or shorter than the template. -->

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/webkit/*` path must exist in `packages/webkit/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `.claude/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/semantic/animations.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const kindClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `.claude/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `.claude/rules/migration.md`.
- Do not add Figma references to Storybook stories. No `parameters.design`, no `parameters.figma`, no Figma URLs in `docs.description.*`, no `@storybook/addon-designs` import. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `.claude/docs/COMPONENT_REQUIREMENTS.md`.
- Do not use `parameters.actions.argTypesRegex` (deprecated in Storybook 8 and silently misroutes Vue 3 emits) or `parameters.actions.handles` (DOM-only). Declare every event explicitly in `argTypes` with a camelCase `on<Event>` key and `{ action: '<emitted-name>' }`. Do not use the legacy CSF2 `Name.args = {...}` form — always object-style CSF3.
- Do not add bespoke Storybook stories beyond Default + Types + Sizes + state stories (`Loading`, `Disabled`) for the props the component actually declares, unless the spec's "Stories (Storybook)" section explicitly justifies the addition. Do not split Types/Sizes into one-story-per-variant — the composite stories are the canonical pattern.
- Do not duplicate the `## Usage` block from the spec inside the Storybook story body. The block is injected once into `parameters.docs.description.component` by the storybook-write skill; copy it nowhere else.
- Do not edit `.claude/docs/DESIGN.md`, `.claude/docs/COMPONENT_REQUIREMENTS.md`, or `.claude/docs/PRIMEVUE_ABSTRACTION.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `.claude/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
