---
name: tracker
category: chart
structure: monolithic
status: implemented
spec_version: 11
created: 2026-11-10
last_updated: 2026-12-22
checksum: e886d466f831eea8a29f0078d34947fed450012556ecdbe1699f539eb5050f3b
---

# Tracker — Component Spec

## Purpose

Use Tracker for the history of a state across periods (an uptime strip); the current state of one resource is a StatusIndicator.

A status strip: one block per period (a day, an hour, a deployment) colored by its severity, with a readout of the period's label on hover or keyboard focus. It shows the history of a state at a glance (uptime, health checks, build results), where a `chart` would plot a measure.

## When to use

- Uptime and availability history: ninety days of a service, a region or an origin.
- Pass/fail history: health checks, scheduled jobs, deployments.
- Any discrete sequence where each period has one state and the pattern of failures matters.

## When NOT to use

- A measured value over time: use `chart` or `spark-chart`.
- The current state of one thing: use `status-indicator`.
- A ranking across categories: use `bar-list`.

## Related

- `status-indicator`: the current state; a Tracker is that state's history.
- `spark-chart`: a measured trend rather than a sequence of states.
- `chart-card`: the box a Tracker sits in, with the uptime figure in its header.

## Best practices

- Write each `label` as period plus state ("Nov 3 · Partial outage"), so the readout stands alone.
- Leave periods with no data without a severity; they render neutral rather than pretending to be healthy.
- Keep the period count fixed for a given view (90 days, 24 hours) so strips stacked in a list line up.
- Put the summary figure (99.98% uptime) beside the strip; the strip shows where, the figure shows how much.

## Usage

```vue
<script setup>
  import Tracker from '@aziontech/ui/tracker'
</script>

<template>
  <Tracker
    aria-label="Application uptime, last 7 days"
    :items="[
      { severity: 'success', label: 'Nov 4 · Operational' },
      { severity: 'success', label: 'Nov 5 · Operational' },
      { severity: 'warning', label: 'Nov 6 · Degraded performance' },
      { severity: 'success', label: 'Nov 7 · Operational' },
      { severity: 'danger', label: 'Nov 8 · Partial outage' },
      { severity: 'success', label: 'Nov 9 · Operational' },
      { label: 'Nov 10 · No data' }
    ]"
  />
</template>
```

**Three ways in** (decision RV-C2-1, rule `azion-ui-content-channels`). The same data renders from a docs page as a tag (`DocMarkdown`, braced attribute values are JSON) and from the site's page JSON as the `Tracker` scene a band draws by name (a `console-showcase-section` with `variant: "diagram"` in its `scene` slot):

```mdx
<Tracker aria-label="Uptime" items={[{ "severity": "success", "label": "Nov 1 · Operational" }]} />
```

```json
{ "component": "Tracker", "props": { "items": [{ "severity": "success", "label": "Nov 1 · Operational" }] } }
```

The function props (`formatValue`) and the events stay Vue. `DocMarkdown` and the scene registry load the component as an async chunk, so neither grows unless a page uses it.

## Props

| Prop        | Type            | Default | Required | JSDoc                                                                                                                                                             |
| ----------- | --------------- | ------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `items`     | `TrackerItem[]` | `[]`    | false    | One block per period, oldest first; each item is `{ id?: string; severity?: ChartSemanticSeverity; label: string }`. No severity renders a neutral no-data block. |
| `loading`   | `boolean`       | `false` | false    | Renders a Skeleton strip in place of the blocks.                                                                                                                  |
| `error`     | `string`        | `''`    | false    | Error message; when set, the strip renders it inline (`role="alert"`, danger tokens kept under forced colors) in place of the blocks.                             |
| `ariaLabel` | `string`        | `''`    | false    | Accessible name of the strip.                                                                                                                                     |

## v-model

| Model                  | Type             | Default | Emits                | Notes                                                                                                                                                                                                                          |
| ---------------------- | ---------------- | ------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `v-model:active-index` | `number \| null` | `null`  | `update:activeIndex` | Index of the active block, via `defineModel('activeIndex')`: pointer, arrows, Home / End and Escape change it, so a page can sync the strip with a sibling chart's `v-model:active-index`. Unbound, the strip keeps it itself. |

## Events

| Event   | Payload               | Notes                                                                                                                                                  |
| ------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `retry` | `(event: MouseEvent)` | The Try again action of the error banner was pressed. The action shows only while `error` is set and the consumer listens to this event; refetch here. |

## Slots

| Slot    | Scope | Notes                                                                                                                                                                                                                              |
| ------- | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `error` | —     | Replaces the inline error banner shown in place of the blocks while `error` is set. The strip is too short for the chart family's label card, so it keeps a banner; listening to `retry` adds the family's Try again action to it. |

## States

- Load states (decision R1-L7-1, roadmap 1.11): every state keeps the 32px strip, so nothing moves when data lands or fails; a failed load is a danger banner, never the empty strip. `loading` draws a Skeleton strip; empty (no items) draws the gray placeholder strip with No data. Not enough data: one period is one block, still data. No match: the strip has no filter; a page filter that matches nothing passes empty `items`, the empty state.
- Visual states: `default`, `active block` (pointer or keyboard; the others dim), `loading` (Skeleton strip), `empty` (one gray placeholder strip, the family's ghost at 40% opacity, with a No data label; announced as No data when the data empties), `error` (inline danger line, `role="alert"`, with a Try again link when the consumer listens to `retry`)
- `data-loading` mirrors `loading`
- `data-severity` on each block: `success` | `warning` | `danger` | `info` | `none`
- `data-active` on the active block; `data-dimmed` on every other block while one is active
- New `items` keep the active block (a poll that returns the same periods leaves the readout and `v-model:active-index` alone); it clears to `null` only when its index no longer exists or the item at that index has a different `id`
- `data-state="open|closed"` on the readout: `open` while a block is active; `data-moving` while it follows from one block to the next

- Its root carries `data-plain-ground`: it is content that must sit on a plain ground, so a `Texture` beside it hides itself, and the texture-backdrop check blocks placing it on a textured band (a texture is a backdrop for text only, RV-T2-1).

- Narrow strips: blocks keep at least 6px; when the strip is too narrow, consecutive periods merge into one block coloured by their worst state (danger, warning, info, success), read as `{count} periods. Worst: {label}`. Pointer and arrows move by block; `v-model:activeIndex` carries the block's worst period. An unmeasured strip (server render) draws one block per period.

## Motion & Animations

| Trigger             | Animation / Transition                                                | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| ------------------- | --------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| active block change | blocks `transition-opacity duration-fast-02 ease-productive-entrance` | `fast-02` · `productive-entrance`                      | `motion-reduce:transition-none` |
| readout follow      | `transition duration-fast-02 ease-productive-entrance`                | `fast-02` · `productive-entrance`                      | `motion-reduce:transition-none` |

## Tokens

| Region          | Token (TOKENS.md)                                                                                                                                                           |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| blocks          | `var(--chart-status-success)`, `var(--chart-status-warning)`, `var(--chart-status-danger)`, `var(--chart-status-info)`, `var(--chart-series-other)` (no data)               |
| readout         | `var(--chart-tooltip-bg)`, `var(--chart-tooltip-text)`, `var(--chart-tooltip-border)`, `.text-label-md`, `var(--shape-control)`, `var(--shadow-sm)`, `var(--container-3xs)` |
| readout spacing | `var(--spacing-xs)`, `var(--spacing-sm)`                                                                                                                                    |
| strip           | 32px tall, 2px gap, `var(--shape-control)` on the outer corners                                                                                                             |
| ring            | `var(--ring-color)`                                                                                                                                                         |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- The strip is one tab stop: `role="group"` named by `ariaLabel`, else by the enclosing ChartCard title (`aria-labelledby`), with `aria-roledescription="status history"`. Inside a ChartCard with a description it is also described by that description, before its own summary.
- Keyboard map: Left / Right move the active block, Home / End jump to the ends, Escape clears the active block. Escape is taken only while there is something to clear, so an idle strip leaves the key to the Dialog or Drawer around it. A reading set from the keyboard clears when focus leaves; one set by the pointer or by a synced chart stays.
- Touch: a tap on the strip makes the block under it active and keeps the readout open until a tap outside the tracker; the strip takes `touch-action: pan-y`, so a sideways drag scrubs across the blocks while a vertical drag still scrolls the page.
- The active block's `label` is announced through the page's one polite live region (`useAnnouncer`), only while this strip's own pointer or keyboard set it: a strip that follows a sibling chart's index stays silent. The visual readout is `aria-hidden`.
- Browse mode: a visually hidden list holds one entry per period label, and a visually hidden summary (`tracker.summary` / `tracker.summaryWorst`: `90 periods. Worst: Nov 8 · Partial outage`) describes the strip through `aria-describedby`, as the table twins of `chart`, `donut-chart` and `map-chart` do.
- Severity never rests on color alone: the label names the state.
- Visible focus: `focus-ring` with a 1px `--bg-surface` offset on the strip (the offset takes the surface color, so it never shows as a white gap in the dark theme).
- Status colors clear 3:1 against the chart surfaces in both themes.
- Forced colors: the blocks keep their status colour (`forced-color-adjust: none`), because a background-painted block would be forced to `Canvas` and the whole tracker would vanish (`src/test/forced-colors-charts.test.ts`).

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: none.
- Keyboard: `ArrowRight`/`ArrowLeft` move the active bar later/earlier, swapped under `dir="rtl"` (`logicalArrowKey`); the oldest bar sits at the start edge.
- Pointer: the hovered bar is measured from the start edge (`rect.right - clientX` under `rtl`), and the readout is anchored with a physical `left: 0` plus the mirrored bar center.
- User data: dates in the readout are printed by `Intl` in the active locale.

## Examples

- Default: ninety days of uptime with a degraded day and an outage.
- Loading: `loading`.
- Empty: `items` empty.
- Error: `error` set, with Try again through `retry`; justified because `error` is a state the data strip owns.
- Markdown: the same data as a `<Tracker>` tag rendered by `DocMarkdown`. Justified: the docs channel (RV-C2-1).
- Page JSON: the same data as a `Tracker` scene in a `console-showcase-section` entry rendered by `SitePage`, with the JSON shown. Justified: the site channel (RV-C2-1).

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
