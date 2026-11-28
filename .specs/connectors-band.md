---
name: connectors-band
category: sections
structure: monolithic
status: implemented
spec_version: 1
checksum: d2d1830340f323e9e3c0330b52022bbf74ebc1021eebe02b9765cce43d5417df
created: 2026-11-28
last_updated: 2026-11-28
---
# ConnectorsBand — Component Spec

## Purpose

The "where we connect" band of a marketing page: a centered statement with an optional button, framed in the middle of the band, with partner marks set on tiles to either side and a connector routed from each tile into the statement. It is a page section — the site places it from a `{ _id: 'connectors-band', props }` entry and binds `props` straight onto it — and it composes `section-module`, `section-title`, `frame-box` and `button`. The connectors are measured from the rendered layout, so they follow the tiles at every width; on narrow screens the tiles wrap in a row under the statement and the connectors rise into it.

## When to use

- To show that Azion plugs into a set of named platforms (cloud marketplaces, providers, distributors) and the statement is what those platforms connect to.
- With two to eight marks; the first half sits on the left, the rest on the right.

## When NOT to use

- For a wall of customer logos with no relationship to show → use `logo-wall-quote` or `recognition-marquee`.
- For integrations the reader browses or filters → use `listing-browser`.
- For a product diagram with named nodes and flows → use `architecture-tabs`.

## Related

- `section-title` — the statement the connectors dock into.
- `logo-wall-quote` — marks as social proof, without connectors.
- `stats-band` — the same frame and marks, for figures.

## Best practices

- Pass a `darkSrc` for any mark drawn in black or in a color that disappears on the dark canvas.
- Tune each mark's `width` so the marks read at the same optical size inside their tiles.
- Keep the `title` to one line on desktop; the hub is sized for a short statement.

## Usage

```vue
<script setup>
import ConnectorsBand from '@aziontech/webkit/connectors-band'
import awsColor from '@aziontech/webkit/assets/aws-extended-color.svg'
import awsReversed from '@aziontech/webkit/assets/aws-extended-reversed.svg'
import azureColor from '@aziontech/webkit/assets/azure-symbol-color.svg'
import gcpColor from '@aziontech/webkit/assets/gcp-symbol-color.svg'
</script>

<template>
  <ConnectorsBand
    eyebrow="Azion on cloud marketplaces"
    title="Azion where your customers already buy cloud"
    description="Your customers can buy the Azion Platform through the cloud marketplace they already use."
    :primary-action="{ label: 'Become a partner', href: '#apply', trailing: true }"
    :marks="[
      { key: 'azure', alt: 'Microsoft Azure', src: azureColor, width: '46%' },
      { key: 'aws', alt: 'Amazon Web Services', src: awsColor, darkSrc: awsReversed, width: '58%' },
      { key: 'gcp', alt: 'Google Cloud', src: gcpColor, width: '52%' }
    ]"
  />
</template>
```

## Props

| Prop | Type | Default | Required | JSDoc |
|---|---|---|---|---|
| `marks` | `ConnectorsBandMark[]` | `[]` | false | The marks set on tiles, in order, the first half on the left and the rest on the right; each item is `{ key, src, alt, darkSrc?, width? }`. |
| `anchor` | `string` | `''` | false | In-page id set on the band's root, so a hash link can target it. |
| `eyebrow` | `string` | `''` | false | Overline above the statement. |
| `title` | `string` | `''` | false | The statement the connectors dock into, rendered by the section title as its `h2`. |
| `description` | `string` | `''` | false | Supporting sentence under the statement. |
| `primaryAction` | `ConnectorsBandAction` | `undefined` | false | Button under the statement; `{ label, href, trailing?, target? }` where `trailing` adds the chevron. Omitted when absent. |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Visual states: `default`, `still` (the reader prefers reduced motion: the connectors are drawn, nothing travels on them)
- Layout: from 768 px the marks sit on both sides of the statement and each connector bends into a port on the statement's edge; below it the tiles wrap in a centered row under the statement and each connector rises into its bottom edge
- Empty: when `marks` is empty the band renders nothing, header included
- The action renders only when it has both `label` and `href`
- A mark with `darkSrc` swaps to it under `data-theme="dark"`; the light image keeps the accessible name and the dark one is `aria-hidden`

## Motion & Animations

| Trigger | Animation / Transition | Token (see `.claude/docs/DESIGN.md` § Animations) | Reduced-motion fallback |
|---|---|---|---|
| mounted, looping | a short packet travels each connector from its tile to the statement, then the connector glows on arrival; SVG `<animate>` on `stroke-dashoffset` and `opacity`, one 3.6 s cycle staggered per connector | none in the catalog (see Theme gaps) | the `<animate>` elements and the packet paths are not rendered while `prefers-reduced-motion: reduce` matches; the connectors stay drawn |

## Tokens

| Region | Token (DESIGN.md) |
|---|---|
| connector line | `var(--illustration-line)` |
| connector fill, packet, hub glow | `var(--primary)` |
| packet core on dark | `var(--illustration-ink)` |
| tile | `var(--illustration-surface-raised)` + `var(--illustration-line-muted)` border + `var(--shape-card)` |
| hub surface | `var(--bg-canvas)` |
| gaps and padding | `var(--spacing-md)`, `var(--spacing-lg)`, `var(--spacing-xxl)` |
| frame rules and marks | `var(--border-default)` (owned by `frame-box`) |
| statement, action | owned by `section-title` and `button` |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
|---|---|---|
| connector packet travel (dash offset along a path, `in-out`) | SVG `<animate>` with a cubic spline, 3.6 s cycle | `TODO: tokenizar` — add a packet-travel animation to the theme catalog and move the connectors onto it |
| connector arrival glow (opacity pulse) | SVG `<animate>` on `opacity`, same cycle | `TODO: tokenizar` — same follow-up |

## Accessibility (WCAG 2.1 AA)

- Visible focus: the action is a `button` link and carries its focus ring; nothing else is interactive.
- Keyboard map: `Tab` reaches the action, `Enter` follows it.
- ARIA: the root is a `section` named by `title` (`aria-label`); each mark is an `img` with its `alt`; the hub glow, the side frames and the connector `svg` are `aria-hidden="true"`.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): text is owned by `section-title`; marks are logos and carry their own color.
- No CSS transition or animation classes; the SVG motion is not rendered under reduced motion.
- Touch target ≥40×40 px — the action is a large button.

## Stories (Storybook)

- Default — the Partners cloud-marketplace marks with the action, bound from `_sections/connectors-band.js`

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
