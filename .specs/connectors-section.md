---
name: connectors-section
category: section
structure: monolithic
status: implemented
stability: preview
spec_version: 1
template: 2
checksum: 5d5221cbdb080e0197778d5f6835088adf29372b168a8ff8dd6cc7e4449600c0
created: 2026-12-16
last_updated: 2026-12-16
---

# ConnectorsSection — Component Spec

## Purpose

The "where we connect" band of a marketing page: a centered statement with an optional button, framed in the middle of the band, with partner marks set on tiles to either side and a connector routed from each tile into the statement. It is a page section: the site places it from a `{ _id: 'connectors-section', props }` entry and binds `props` straight onto it. It composes the shared `SectionBand` part (`module` and `registration-frame`, with `label` set to `title`), `module-header` for the statement, `third-party-logo` for the marks and `button` for the action. The connectors are measured from the rendered layout, so they follow the tiles at every width; below `md` the tiles wrap in a row under the statement and the connectors rise into it. Ported from the 5.x connectors band (main #1217).

## When to use

- Use ConnectorsSection to show that Azion plugs into a set of named platforms (cloud marketplaces, providers, distributors), and the statement is what those platforms connect to.
- Rendering page JSON, or you need a whole band with no custom content: the section (`connectors-section`). There is no hand-composed primitive: build a custom band from `Module`, `ModuleHeader` and `RegistrationFrame`.
- With two to eight marks; the first half sits at the inline start, the rest at the inline end.

## When NOT to use

- For a wall of customer logos with no relationship to show: use `logo-wall-section` or `recognition-marquee-section`.
- For integrations the reader browses or filters: use `listing-index-section`.
- For a product diagram with named nodes and flows: use `architecture-tabs-section`.

## Related

- `module-header`: the statement the connectors dock into.
- `logo-wall-section`: marks as social proof, without connectors.
- `stats-section`: the same frame, for figures.

## Best practices

- Pass `logoLight` beside `logo` for any mark whose dark-theme file differs, such as a wordmark drawn in black (`logo` is then the reversed file).
- Keep the `title` to one line on desktop; the statement cell is sized for a short sentence.
- Use symbol marks or short wordmarks: a tile is 56 px (64 px from `md`) and the mark is 24 px tall.

## Usage

```vue
<script setup>
  import awsExtendedColor from '@aziontech/ui/assets/aws-extended-color.svg'
  import awsExtendedReversed from '@aziontech/ui/assets/aws-extended-reversed.svg'
  import azureSymbolColor from '@aziontech/ui/assets/azure-symbol-color.svg'
  import ConnectorsSection from '@aziontech/ui/connectors-section'
  import gcpSymbolColor from '@aziontech/ui/assets/gcp-symbol-color.svg'
</script>

<template>
  <ConnectorsSection
    eyebrow="Azion on cloud marketplaces"
    title="Azion where your customers already buy cloud"
    description="Your customers can buy the Azion Platform through the cloud marketplace they already use."
    :primary-action="{ label: 'Become a partner', href: 'https://example.com/partners', trailing: true }"
    :marks="[
      { name: 'Microsoft Azure', logo: azureSymbolColor },
      { name: 'Amazon Web Services', logo: awsExtendedReversed, logoLight: awsExtendedColor },
      { name: 'Google Cloud', logo: gcpSymbolColor }
    ]"
  />
</template>
```

## Props

| Prop            | Type                      | Default     | Required | JSDoc                                                                                                                                                                       |
| --------------- | ------------------------- | ----------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `marks`         | `ConnectorsSectionMark[]` | `[]`        | false    | The marks set on tiles, in order, the first half at the inline start and the rest at the inline end; each is `{ name, logo, logoLight? }`. The band renders nothing when empty. |
| `anchor`        | `string`                  | `''`        | false    | In-page id set on the band so a `#hash` link can scroll to it.                                                                                                              |
| `eyebrow`       | `string`                  | `''`        | false    | Eyebrow above the statement.                                                                                                                                                |
| `title`         | `string`                  | `''`        | false    | The statement the connectors dock into, rendered as the band's `h2` and naming its region.                                                                                  |
| `description`   | `string`                  | `''`        | false    | Supporting sentence under the statement.                                                                                                                                    |
| `primaryAction` | `ModuleHeaderAction`      | `undefined` | false    | Large button under the statement; `{ label, href, trailing?, target? }`. Shown only with a label and a link.                                                                |

## Events

| _none_ | — | — |

## Slots

| _none_ | — | — |

## States

- Extension points: `ConnectorsSectionProps` and `ConnectorsSectionMark` are exported (and `ModuleHeaderAction` re-exported); the consumer `class` merges onto the root; the root `data-testid` falls back to `connectors-section` and the parts are `${testId}__region`, `__tile`, `__connectors`; the root carries `data-slot="connectors-section"` and the parts carry `data-slot` (`connectors-section-region`, `-hub`, `-tile`, `-connector`, `-packet`).
- Visual states: `default`, `still` (the reader prefers reduced motion: the connectors are drawn and nothing travels on them)
- Layout: `data-layout` on the region is `side` from `md` (the tiles sit on both sides of the statement and each connector bends into a port on the statement's edge) and `stack` below it (the tiles wrap in a centered row under the statement and each connector rises into its bottom edge)
- Empty: when `marks` is empty the band renders nothing, header included
- The action renders only when `primaryAction` has both `label` and `href`
- A mark with `logoLight` draws `logo` on the dark theme and `logoLight` on the light theme (`third-party-logo`'s pair)
- The connectors are drawn after the first measure; before it (and on the server) the SVG is empty

## Motion & Animations

| Trigger          | Animation / Transition                                                                                                                                                                          | Token                              | Reduced-motion fallback                                                                                                                        |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| mounted, looping | a short packet travels each connector from its tile to the statement, then the connector glows on arrival; SVG `<animate>` on `stroke-dashoffset` and `opacity`, one 3.6 s cycle staggered per connector | none in the catalog (see Theme gaps) | the `<animate>` elements and the packet paths are not rendered while `prefers-reduced-motion: reduce` matches; the connectors stay drawn |

## Tokens

| Region                           | Token (TOKENS.md)                                                                                    |
| -------------------------------- | ---------------------------------------------------------------------------------------------------- |
| connector line                   | `var(--illustration-line)`                                                                           |
| connector fill, packet, hub glow | `var(--primary)`                                                                                     |
| packet core on dark              | `var(--illustration-ink)`                                                                            |
| tile                             | `var(--illustration-surface-raised)` + `var(--illustration-line-muted)` border + `var(--shape-card)` |
| statement cell                   | `var(--bg-canvas)`                                                                                   |
| gaps and padding                 | `var(--spacing-md)`, `var(--spacing-lg)`, `var(--spacing-2xl)`                                      |
| frame rules and marks            | `var(--border-default)` (owned by `registration-frame`)                                              |
| statement, action                | owned by `module-header` and `button`                                                                |
| anchor scroll offset             | `var(--spacing-2xl)`                                                                                 |

## Theme gaps

| Figma variable                                                | Temporary primitive                                      | Follow-up                                                                                |
| ------------------------------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| connector packet travel (dash offset along a path, `in-out`)  | SVG `<animate>` with a cubic spline, 3.6 s cycle         | add a packet-travel animation to the theme catalog and move the connectors onto it       |
| connector arrival glow (opacity pulse)                        | SVG `<animate>` on `opacity`, same cycle                 | same follow-up                                                                           |

## Accessibility (WCAG 2.1 AA)

- Visible focus: the action is a `button` link and carries its focus ring; nothing else is interactive.
- Keyboard map: `Tab` reaches the action, `Enter` follows it.
- ARIA: the root `<section>` (from `SectionBand`) is the band's one region, named by `title`; the statement is its `h2`; each mark is an image named by its `name`; the glow, the side frames and the connector `svg` are `aria-hidden="true"`. An action whose `target` is `_blank` is named by its label followed by the locale's `common.newTab` words.
- Contrast ≥4.5:1 (text) / ≥3:1 (large + icons): text is owned by `module-header`; marks are logos and carry their own colours.
- No CSS transition or animation classes; the SVG motion is not rendered under reduced motion.
- Touch target ≥40×40 px: the action is a large button.

## Internationalization

No built-in strings: every visible and announced text is a prop from the page JSON, and the new-tab words come from the locale through `SectionActions`.

- Formatting: none.

## Right-to-left

- Layout: logical utilities and `insetInlineStart` only; the first half of the marks sits at the inline start, so the sides swap under `dir="rtl"`. The connectors are routed from the measured positions, so they follow the mirrored tiles.
- Icons: the action's trailing chevron is mirrored by the stylesheet.
- Keyboard: the action only.
- User data: none.

## Responsive

- Container queries: none; the band switches layout at the `md` breakpoint (`48rem`).
- Narrow (below `md`): the tiles wrap in a centered row under the statement, the side frames and the glow are hidden, and the connectors rise from each tile into the statement's bottom edge.
- Touch: the action is a large button; nothing depends on hover.
- Reflow: no horizontal scroll at 320 px and 200 % zoom; the tiles wrap.

## Performance

- Bundle budget: 11 KB gzip, the `.size-limit.json` entry `connectors-section` (to be measured at integration).
- Runtime budget: one `ResizeObserver` on the region and the statement; each resize measures the tiles once and recomputes the paths; the packets run on SVG `<animate>`, off the main thread's style work.
- Heavy parts: none.

## Examples

- Default: three cloud marketplaces with the action.
- Site JSON `site-partners.json` / `site-partners.vue` holds the Partners page band of the 5.x connectors band, four marks with an in-page anchor.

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
