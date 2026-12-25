---
name: chart-card
category: chart
structure: composition
status: implemented
checksum: c5f1a919b446b01e4416686aab4f348d42950cc8c3018042a47e3ac4b7ca091f
spec_version: 9
created: 2026-10-20
last_updated: 2026-12-25
---

# ChartCard — Component Spec

## Purpose

Use ChartCard as the frame of a chart on a dashboard; for one box of other content use Card, and for a collection of records as cards use CardList.

The box a dashboard chart lives in: a header with the title, the description and a controls zone, a content area padded or flush, an optional footer, and two optional handles that let the person move the card and resize it on a dashboard grid. The span (grid columns) and height are two-way models applied through custom properties, so the consumer's grid lays cards out with no script, and the reorder state stays with the page that owns the grid.

## When to use

- Every chart on a metrics dashboard, so title, description, menu and size read the same everywhere.
- A dashboard the person arranges: drag a card to reorder it, drag a corner to make it wider or taller.

## When NOT to use

- A KPI figure: use `stat-tile`, which is its own surface.
- A general content card with no chart: use `card`.
- A chart inline in a page section with its own heading: render `chart` alone.
- A table, a log or a form panel on a dashboard that is not a chart: use `card` (composed in a `dashboard-grid` item for span and height); a grid of draggable, resizable cards: let `dashboard-grid` / `dashboard-grid-item` own the span, the height and their bounds.

## Related

- `chart`, `donut-chart`, `map-chart`, `gauge-chart`, `tracker`: what goes inside the content area; a chart inside a card takes its accessible name from the card title when it has no `ariaLabel`.
- `card`: the general-purpose card; ChartCard shares its surface tokens.
- `dropdown-menu`: the "More options" menu (Copy query, Download CSV) composed into the controls zone.

## Best practices

- Put the aggregation tag (Sum, Average) and the variation tag in `ChartCard.Action`, before the menu.
- Keep filters and the time range above the grid, never inside a card.
- Use `:padded="false"` content for a plot that should run edge to edge, padded (the default) for everything else.
- Give the page's grid `--chart-grid-columns` per breakpoint so a 6-column card never overflows a 1-column phone layout.
- Persist `span` and `height` with the dashboard layout; they are plain numbers.

## Usage

```vue
<script setup>
  import { ref } from 'vue'
  import ChartCard from '@aziontech/ui/chart-card'

  const span = ref(6)
  const height = ref(552)
</script>

<template>
  <div class="grid grid-cols-12 gap-(--spacing-md)">
    <ChartCard
      v-model:span="span"
      v-model:height="height"
      draggable
      resizable
    >
      <ChartCard.Header>
        <ChartCard.DragHandle />
        <ChartCard.Title>Threats vs requests</ChartCard.Title>
        <ChartCard.Action>Sum</ChartCard.Action>
      </ChartCard.Header>
      <ChartCard.Description
        >Requests WAF analyzed, split into blocked, logged and allowed.</ChartCard.Description
      >
      <ChartCard.Content>Chart goes here</ChartCard.Content>
      <ChartCard.Footer>Last 24 hours</ChartCard.Footer>
      <ChartCard.ResizeHandle />
    </ChartCard>
  </div>
</template>
```

Tree-shaking alternative:

```vue
<script setup>
  import ChartCard from '@aziontech/ui/chart-card-root'
  import ChartCardHeader from '@aziontech/ui/chart-card-header'
  import ChartCardContent from '@aziontech/ui/chart-card-content'
</script>
```

## Sub-components

The root `chart-card.vue` renders a `div` with `role="group"` and the card surface (a group, not a `section`, so a dashboard of many cards does not bury the page landmarks; the header and footer rows are plain `div`s for the same reason, since a `header` or `footer` outside a sectioning element is a page banner or contentinfo). It provides a context (`injection-key.ts` + `composables/use-chart-card-context.ts`) holding the test id, the title and description ids (picked up by a nested `chart` for `aria-labelledby` / `aria-describedby`), `draggable`, `resizable`, the span and height bounds, the current span and height, and the functions `armDrag`, `move`, `startResize`, `resizeTo` and `endResize`. Every part throws a clear error when used outside `<ChartCard>`. The root carries `data-slot="chart-card"`, and `./chart-card` exports `useChartCardContext` (it throws outside `ChartCard`) and the `ChartCardContext` type, so an app can write its own context-aware part (`CODE_QUALITY.md` § 3.5).

- `chart-card.vue`: the root: surface, span and height models, native drag arming, resize bookkeeping.
- `chart-card-header/chart-card-header.vue`: the header row, at least 56px tall, hairline under it.
  - Props: _none_.
  - Events: _none_.
  - Slots: `default`: handle, title and controls in reading order.
- `chart-card-title/chart-card-title.vue`: the title (`.text-title-sm`, wrapping, never truncated), a `div` (not a heading, as shadcn's CardTitle: the card sits under any heading level) whose id names the card and the chart inside.
  - Props: _none_.
  - Events: _none_.
  - Slots: `default`: plain-text title.
- `chart-card-description/chart-card-description.vue`: one line of context under the header (`.text-body-sm`, `var(--text-muted)`), whose id describes the chart inside.
  - Props: _none_.
  - Events: _none_.
  - Slots: `default`: plain-text description.
- `chart-card-controls/chart-card-controls.vue`: the trailing zone of the header for tags and the options menu. Attached to the root as `ChartCard.Action` (shadcn's CardAction); imported alone from `@aziontech/ui/chart-card-controls`.
  - Props: _none_.
  - Events: _none_.
  - Slots: `default`: the consumer's tags, buttons and dropdown.
- `chart-card-drag-handle/chart-card-drag-handle.vue`: a grip button that arms native drag on the card while pressed; arrow keys emit the root's `move`. Renders nothing unless the root is `draggable`.
  - Props: `ariaLabel?: string` (default `''`; empty reads `Move` plus the card title, or the locale catalog's `Move card` when the card has no title). The handle is described by the key hint (`Use the arrow keys to move the card.`) and shows the move glyph (`az az-move`).
  - Events: _none_ (flows through the root's `move`, `drag-start`, `drag-end`).
  - Slots: _none_.
- `chart-card-content/chart-card-content.vue`: the body; fills the remaining height.
  - Props: `padded?: boolean` (default `true`: the inner padding; `false` for an edge-to-edge plot, the same name and polarity as `card`).
  - Events: _none_.
  - Slots: `default`: the chart.
- `chart-card-footer/chart-card-footer.vue`: an optional row under the content, hairline above it.
  - Props: _none_.
  - Events: _none_.
  - Slots: `default`: period, source, or a link.
- `chart-card-resize-handle/chart-card-resize-handle.vue`: the corner grip that resizes the card: pointer drag with pointer capture, arrow keys from the keyboard. A `role="separator"` with `aria-valuenow` / `aria-valuemin` / `aria-valuemax` on the span and `aria-valuetext` naming columns and height. Renders nothing unless the root is `resizable`. Inside a `DashboardGrid` narrower than `@3xl`, where the board is one column and a span changes nothing, it is hidden (`@max-3xl/dashboard-grid:hidden`).
  - Props: `ariaLabel?: string` (default `''`; empty uses the locale catalog, `Resize card` in English).
  - Events: _none_ (flows through the root's `update:span`, `update:height`, `resize-start`, `resize-end`).
  - Slots: _none_.

<!-- Resulting layout:

  packages/ui/src/components/chart/chart-card/
  ├── chart-card.vue
  ├── index.ts
  ├── injection-key.ts
  ├── composables/use-chart-card-context.ts
  ├── chart-card-header/chart-card-header.vue
  ├── chart-card-title/chart-card-title.vue
  ├── chart-card-description/chart-card-description.vue
  ├── chart-card-controls/chart-card-controls.vue
  ├── chart-card-drag-handle/chart-card-drag-handle.vue
  ├── chart-card-content/chart-card-content.vue
  ├── chart-card-footer/chart-card-footer.vue
  └── chart-card-resize-handle/chart-card-resize-handle.vue
-->

## Props

| Prop        | Type      | Default | Required | JSDoc                                                                 |
| ----------- | --------- | ------- | -------- | --------------------------------------------------------------------- |
| `draggable` | `boolean` | `false` | false    | Shows the drag handle and lets the card be dragged to a new position. |
| `resizable` | `boolean` | `false` | false    | Shows the resize handle.                                              |
| `minSpan`   | `number`  | `3`     | false    | Fewest grid columns the card may span.                                |
| `maxSpan`   | `number`  | `12`    | false    | Most grid columns the card may span.                                  |
| `minHeight` | `number`  | `240`   | false    | Smallest height in pixels the resize handle allows.                   |
| `maxHeight` | `number`  | `960`   | false    | Largest height in pixels the resize handle allows.                    |
| `ariaLabel` | `string`  | `''`    | false    | Accessible name of the card when it has no title.                     |

## v-model

| Model            | Type                  | Default     | Emits           | Notes                                                                                                                                                                            |
| ---------------- | --------------------- | ----------- | --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-model:span`   | `number`              | `6`         | `update:span`   | Grid columns the card spans, applied as `--chart-card-span` and capped by the grid's `--chart-grid-columns`.                                                                     |
| `v-model:height` | `number \| undefined` | `undefined` | `update:height` | Height in pixels, applied as `--chart-card-height`; absent means the content decides. Below `md` and on a coarse pointer it is a minimum height, so a taller legend never clips. |

## Events

| Event          | Payload                                                                  | Notes                                                                                                                                                                                                                          |
| -------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `move`         | `(event: KeyboardEvent, direction: 'up' \| 'down' \| 'left' \| 'right')` | An arrow key on the drag handle; the page moves the card in its own order.                                                                                                                                                     |
| `drag-start`   | `(event: DragEvent)`                                                     | Native drag began from the handle; the page records the source.                                                                                                                                                                |
| `drag-end`     | `(event: DragEvent)`                                                     | Native drag ended, dropped or cancelled.                                                                                                                                                                                       |
| `resize-start` | `(event: PointerEvent)`                                                  | A pointer resize began on the handle.                                                                                                                                                                                          |
| `resize-end`   | `(event: PointerEvent \| KeyboardEvent)`                                 | A resize finished: pointer released, or a keyboard nudge committed. A keyboard step emits only `resize-end` (no `resize-start`): pair the two only for pointer resizes, or treat each lone `resize-end` as one committed step. |

## Slots

| Slot      | Scope | Notes                                                          |
| --------- | ----- | -------------------------------------------------------------- |
| `default` | —     | The parts: Header, Description, Content, Footer, ResizeHandle. |

## States

- Visual states: `default`, `dragging` (the card dims while it travels), `resizing`, `focus-visible` on each handle
- `data-draggable`, `data-resizable` mirror the props
- `data-dragging` while a native drag runs; `data-resizing` while a pointer resize runs
- `data-flush` on the content is set when the padding is off (`padded` false)
- Responsive: the root is the `@container/chart-card`. The header and footer wrap; the controls stay at the end of the title row, and when they cannot fit beside the title they wrap to a line of their own, still aligned to the end, never stretched to full width under a start-aligned title. On a coarse pointer the header keeps 20px between its controls and 16px between its lines, so the touch areas of a `Hint` and a button beside it never overlap. The title is never truncated: it takes its own width and wraps when the card is narrower than it. Below `md` and on a coarse pointer the `height` model is a minimum (`min-height`), so content taller than the chosen height (a legend whose rows are 44 px tall on touch) grows the card instead of being clipped.

## Motion & Animations

| Trigger              | Animation / Transition                                         | Token (see `contributing/docs/TOKENS.md` § Animations) | Reduced-motion fallback         |
| -------------------- | -------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------- |
| dragging dim         | `transition-opacity duration-fast-02 ease-productive-entrance` | `fast-02` · `productive-entrance`                      | `motion-reduce:transition-none` |
| handle hover / focus | `transition-colors duration-fast-02 ease-productive-entrance`  | `fast-02` · `productive-entrance`                      | `motion-reduce:transition-none` |

A pointer resize follows the pointer 1:1 with no transition; it is direct manipulation, not motion.

## Tokens

| Region              | Token (TOKENS.md)                                                 |
| ------------------- | ----------------------------------------------------------------- |
| surface             | `var(--bg-surface)`, `var(--border-default)`, `var(--shape-card)` |
| title               | `.text-title-sm`, `var(--text-default)`                           |
| description, footer | `.text-body-sm`, `var(--text-muted)`                              |
| handles             | `var(--text-muted)`, `var(--bg-hover)`, `var(--shape-button)`     |
| spacing             | `var(--spacing-xs)`, `var(--spacing-sm)`, `var(--spacing-md)`     |
| focus               | `var(--ring-color)`                                               |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- The card is a `role="group"` named by its title (`aria-labelledby`) or by `ariaLabel`; it is not a region landmark, so ten cards on a dashboard add no landmarks.
- The drag and resize handles draw 24 px but take pointer input over 40 px (a transparent `before:` hit area 8 px around them), 44 px on a coarse pointer (10 px around them).
- Drag handle: a real `<button>` named "Move" plus the card title ("Move card" without a title), described by the arrow-key hint. Keyboard map: arrow keys emit `move` with the direction; the page reorders and keeps focus on the handle, and the handle announces "Moved to position 2 of 3" through the shared polite live region. Dragging never requires a pointer.
- Resize handle: `role="separator"`, one tab stop, `aria-valuenow` / `aria-valuemin` / `aria-valuemax` on the span and `aria-valuetext` such as "6 of 12 columns, 552 pixels tall". Keyboard map: Left / Right change the span by one column, Up / Down change the height by 24 pixels, Home / End jump to the smallest and largest span, Escape cancels a pointer resize in progress.
- Both handles are at least 24px with a visible focus ring (`focus-ring`).
- `motion-reduce:transition-none` on every transition.

## Right-to-left

- Layout: logical utilities only (`ms-`/`me-`, `ps-`/`pe-`, `start-`/`end-`, `text-start`), so the layout mirrors under `dir="rtl"`.
- Icons: the drag and resize grips are symmetric and do not mirror.
- Keyboard: the drag handle moves the card one slot with the arrow keys and the resize handle grows (`ArrowRight`) or shrinks (`ArrowLeft`) the column span; both swap under `dir="rtl"` (`logicalArrowKey`).
- Pointer: the resize delta is inverted under `rtl` (`useDirection(handleEl)`), so dragging toward the end edge widens the card.
- User data: chart values keep the number format of the locale.

## Examples

- Default: a padded card around a chart, with title, description and footer.
- WithControls: aggregation and variation tags plus the options menu (Copy query, Download CSV) in `ChartCard.Action`.
- Unpadded: unpadded (`:padded="false"`) content for an edge-to-edge plot; its legend carries its own margin, because text never sits on the frame.
- Resizable: `resizable` in a 12-column grid, span and height bound with `v-model`; the description reports the span.
- Draggable: three cards in a 12-column grid, reordered by drag and by keyboard.

Justification: ChartCard has no `variant` / `size` axis; its axes are the content inset and the two optional handles, and each handle is a behavior the consumer must see wired to a grid.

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
