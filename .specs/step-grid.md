---
name: step-grid
category: sections
structure: monolithic
status: implemented
spec_version: 1
checksum: bac0d3a21acc8833f55a6d988ab620ad092602aa4423b5ab39eb70bf4b949e3c
created: 2026-11-28
last_updated: 2026-11-28
---
# StepGrid — Component Spec

## Purpose

The "how it works" band of a marketing page: a section title with an optional button beside it, over a framed row of numbered steps, each with a short overline title and one sentence. It is a page section — the site places it from a `{ _id: 'step-grid', props }` entry and binds `props` straight onto it — and it composes `section-module`, `section-title`, `frame-box`, `card-grid` and `button`. Each step is numbered by its position, and on wide screens a rule joins the numbers and fills in step by step when the band scrolls into view.

## When to use

- To explain a process the reader goes through in order, in three to six short steps (apply, integrate, launch).
- To close a page block that ends in one call to action the steps lead to; set `primaryAction`.

## When NOT to use

- For capabilities or use cases that have no order → use `use-cases`.
- For a feature list with icons and links → use `feature-tiles`.
- For a single numbered figure or a stat row → use `stats-band`.

## Related

- `use-cases` — the unordered sibling; same frame, cells led by an icon instead of a number.
- `section-title` — the header the band renders above the steps.
- `stats-band` — figures in a frame, when the band proves rather than explains.

## Best practices

- Keep each step `title` to one or two words; it is set as an overline.
- Keep each `description` to one sentence; the step reads at a glance.
- Use three, four or six steps: the grid picks three or four columns so the last row leaves the fewest empty cells.

## Usage

```vue
<script setup>
import StepGrid from '@aziontech/webkit/step-grid'
</script>

<template>
  <StepGrid
    anchor="how-to-publish"
    title="How to publish on Azion Marketplace"
    description="Fill out one form and Azion's partner team guides you from the integration to your first customer."
    :primary-action="{ label: 'Become a partner', href: '#apply', trailing: true }"
    :items="[
      { title: 'Apply', description: 'Fill out the partner form with your company and your software.' },
      { title: 'Integrate', description: 'Build or adapt your template or function for the Azion Platform.' },
      { title: 'Create your offer', description: 'Choose how you charge, from free to consumption based.' },
      { title: 'Launch and sell', description: 'Your listing goes live in Azion Console.' }
    ]"
  />
</template>
```

## Props

| Prop | Type | Default | Required | JSDoc |
|---|---|---|---|---|
| `items` | `StepGridItem[]` | `[]` | false | The steps, in order, each numbered by its position; each item is `{ title, description }`. |
| `anchor` | `string` | `''` | false | In-page id set on the band's root, so a hash link can target it. |
| `eyebrow` | `string` | `''` | false | Overline above the section title. |
| `title` | `string` | `''` | false | Headline of the band, rendered by the section title as its `h2`. |
| `description` | `string` | `''` | false | Supporting sentence under the headline. |
| `primaryAction` | `StepGridAction` | `undefined` | false | Button beside the headline; `{ label, href, trailing?, target? }` where `trailing` adds the chevron. Omitted when absent. |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`, `started` (the band reached 40% visibility; the rules between the step numbers fill in)
- `data-started` is set on the steps track while the band is in view and removed once it leaves the viewport, so the fill replays on the next visit
- Empty: when `items` is empty the band renders nothing, header included
- The action renders only when it has both `label` and `href`
- Columns: four when that leaves fewer empty cells in the last row than three, otherwise three; below `lg` the cells stack and the joining rules are hidden

## Motion & Animations

| Trigger | Animation / Transition | Token (see `.claude/docs/DESIGN.md` § Animations) | Reduced-motion fallback |
|---|---|---|---|
| band enters the viewport (`data-started`) | each joining rule scales from 0 to full width along x: `motion-safe:transition-[scale] motion-safe:duration-slow-01 motion-safe:ease-linear motion-safe:[transition-delay:var(--step-delay)]`, staggered one `duration-slow-01` segment per rule (`--step-delay: calc(var(--transition-duration-slow-01) * n)` set inline per rule, the same stagger seam as `shell-mockup-part`) | `duration-slow-01` (`--transition-duration-slow-01`) | `motion-reduce:transition-none` — the rules appear filled at once |

## Tokens

| Region | Token (DESIGN.md) |
|---|---|
| step number | `.text-big-number-md` + `var(--text-muted)` |
| step title | `.text-overline-md` + `var(--text-muted)` |
| step description | `.text-body-lg` + `var(--text-default)` |
| joining rule (track) | `var(--border-default)` |
| joining rule (fill) | `var(--primary)` |
| gaps | `var(--spacing-xl)`, `var(--spacing-md)`, `var(--spacing-sm)` |
| frame rules and marks | `var(--border-default)` (owned by `frame-box`) |
| header, action | owned by `section-title` and `button` |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
|---|---|---|
| _none_ | — | — |

## Accessibility (WCAG 2.1 AA)

- Visible focus: the action is a `button` link and carries its focus ring; nothing else is interactive.
- Keyboard map: `Tab` reaches the action, `Enter` follows it.
- ARIA: the root is a `section` named by `title` (`aria-label`); each step is an `article` whose title is its `h3`; the step number stays in the reading order before the title; the joining rules are `aria-hidden="true"`.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): body text on `var(--text-default)`, numbers and titles on `var(--text-muted)` at large and overline scale.
- `motion-reduce:transition-none` on every rule fill; the fill is also gated by `motion-safe:`.
- Touch target ≥40×40 px — the action is a large button.

## Stories (Storybook)

- Default — the four Marketplace publishing steps with the title action, bound from `_sections/step-grid.js`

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
