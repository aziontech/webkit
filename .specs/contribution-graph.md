---
name: contribution-graph
category: chart
structure: monolithic
status: implemented
stability: preview
spec_version: 5
template: 2
checksum: f4a136e4f226d19d0459303deda5a6370139be809a4744c8e8e309d0366cadb0
created: 2026-11-24
last_updated: 2026-12-22
---

# ContributionGraph — Component Spec

## Purpose

Use ContributionGraph for a 52-week × 7-day calendar heatmap of daily activity intensity (platform contributions, deployments, builds, Copilot tasks) across a year. Each day renders as a cell shaded across five sequential intensity levels (0–4), with month and weekday axes, a hover and keyboard-focus readout, an intensity legend, and optional day selection so clicking a cell filters a sibling history list.

Unlike `Tracker` (a 1D status strip of discrete severities for uptime) or `Chart` (a continuous time-series plot), `ContributionGraph` reveals weekly and seasonal cadence of daily counts at a glance.

## When to use

- User profile platform contributions across a year, paired with a year-over-year selector and a `Timeline` of contribution history.
- Daily deployment, build, or AI workflow cadence over a 12-month period where streaks and active days matter.
- Any calendar-aligned daily intensity heatmap with up to 366 days where selecting a day filters activity details.

## When NOT to use

- Uptime or pass/fail severity history across discrete periods: use `tracker`.
- A continuous measured trend over time (requests/sec, latency, bandwidth): use `chart` or `spark-chart`.
- Comparing totals across named categories: use `bar-list`.
- Picking a single date or date range in a form: use `date-picker` or `date-range-picker`.

## Related

- `tracker`: 1D severity strip for service uptime; `contribution-graph` is a 2D calendar grid of quantitative intensity.
- `timeline`: chronological activity feed commonly paired below `contribution-graph` and filtered by its `v-model:selected-date`.
- `stat-tile-group`: summary KPI strip placed above `contribution-graph` (total contributions, streaks, deployments).
- `card`: the surface `contribution-graph` usually sits inside; the graph itself has no outer card chrome.

## Best practices

- Supply ISO date strings (`YYYY-MM-DD`) in `items`; days without an entry render as level `0` (zero activity) so the calendar grid stays continuous.
- Pass `year` (e.g. `2026`) when showing a calendar year paired with a year-over-year selector; omit `year` to render the rolling 52 weeks ending at `endDate` (or the latest item date).
- Bind `v-model:selected-date` to filter a sibling `Timeline` or list to that day, and provide a visible clear control when a date is selected.
- Always supply `ariaLabel` naming the subject and period (e.g. `"Platform contributions in 2026"`).
- Don't use it to compare amounts precisely; five intensity steps show a pattern, so put the exact numbers in a table or `StatTile`s next to it.
- Don't place it on a `Texture`; it carries `data-plain-ground`.

## Usage

```vue
<script setup lang="ts">
  import ContributionGraph from '@aziontech/ui/contribution-graph'
  import { ref } from 'vue'

  const selectedDate = ref<string | null>(null)
  const items = [
    { date: '2026-11-18', count: 6, level: 3 },
    { date: '2026-11-19', count: 12, level: 4 },
    { date: '2026-11-20', count: 2, level: 1 }
  ]
</script>

<template>
  <ContributionGraph
    v-model:selected-date="selectedDate"
    :items="items"
    :year="2026"
    aria-label="Platform contributions in 2026"
  />
</template>
```

## Props

| Prop         | Type                      | Default     | Required | JSDoc                                                                                                                                           |
| ------------ | ------------------------- | ----------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `items`      | `ContributionGraphItem[]` | `[]`        | false    | Daily contribution entries (`{ date: string; count: number; level?: ContributionGraphLevel; label?: string }`). Missing days render at level 0. |
| `year`       | `number`                  | `undefined` | false    | Calendar year to display (Jan 1 – Dec 31). When omitted, displays 52 weeks ending at `endDate` or the latest item date.                         |
| `endDate`    | `string`                  | `''`        | false    | ISO date (`YYYY-MM-DD`) ending a rolling 52-week window when `year` is omitted.                                                                 |
| `showLegend` | `boolean`                 | `true`      | false    | Renders the `Less … More` intensity legend in the footer.                                                                                       |
| `loading`    | `boolean`                 | `false`     | false    | Renders a Skeleton placeholder in place of the calendar grid.                                                                                   |
| `error`      | `string`                  | `''`        | false    | Error message; when set, the failed placeholder (danger label, message, Try again) replaces the grid.                                           |
| `ariaLabel`  | `string`                  | `''`        | false    | Accessible name of the contribution grid.                                                                                                       |

## v-model

| Model                   | Type             | Default | Emits                 | Notes                                                                                               |
| ----------------------- | ---------------- | ------- | --------------------- | --------------------------------------------------------------------------------------------------- |
| `v-model:selected-date` | `string \| null` | `null`  | `update:selectedDate` | ISO date (`YYYY-MM-DD`) of the selected day, or `null`. Clicking an already-selected day clears it. |

## Events

| Event    | Payload                                                            | Notes                                                                                                                                                        |
| -------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `select` | `(event: MouseEvent \| KeyboardEvent, item: ContributionGraphDay)` | Fires when a day cell is activated by pointer click or Enter/Space.                                                                                          |
| `retry`  | `(event: MouseEvent)`                                              | The Try again button of the failed placeholder was pressed. The button shows only while `error` is set and the consumer listens to this event; refetch here. |

## Slots

_No slots._

## States

- Load states of the chart family (decision R1-L7-1, roadmap 1.11): every state keeps the component's box, so nothing moves when data lands or fails. `loading` draws a Skeleton of the content. Empty draws a gray placeholder in the shape of the grid (gray day cells, the loading height) (`--chart-series-other` at 40% opacity, decorative and hidden from assistive tech) under a label card (No activity recorded). A failed load (`error`, `data-error`) is never shown as empty: the same placeholder carries a danger label (`contributionGraph.errorTitle`) with the `error` message under it in a `role="alert"` region, and a secondary Try again button when the consumer listens to `retry`. Not enough data: a few days draw as a few cells of the year, which is the data; there is no separate not-enough-data state. No match: the graph has no filter of its own; a page filter that matches nothing passes empty `items`, the empty state.
- Visual states: `default`, `hover` / `focus-visible` (active cell readout), `selected` (`aria-selected="true"` / `data-selected`), `loading` (Skeleton placeholder), `empty` (a gray grid placeholder with the No activity recorded label when `items` is empty and no `year` is set; with a `year` the grid renders all at level 0), `error` (failed placeholder).
- `data-loading` mirrors `loading` on the root; `data-error` is set when `error` is non-empty and not loading.
- `data-level` (`0` | `1` | `2` | `3` | `4`) on each day cell; `data-selected` when the cell matches `selectedDate`.
- Root carries `data-plain-ground` so a `Texture` beside it hides itself.

## Motion & Animations

| Trigger                | Animation / Transition                                        | Token (see `.claude/docs/DESIGN.md` § Animations) | Reduced-motion fallback         |
| ---------------------- | ------------------------------------------------------------- | ------------------------------------------------- | ------------------------------- |
| cell hover / selection | `transition-colors duration-fast-02 ease-productive-entrance` | `fast-02` · `productive-entrance`                 | `motion-reduce:transition-none` |

## Tokens

| Region                             | Token (DESIGN.md)                                              |
| ---------------------------------- | -------------------------------------------------------------- |
| typography (axis, footer, readout) | `.text-label-sm`                                               |
| level 0 cell                       | `var(--bg-placeholder)`                                        |
| level 1 cell                       | `var(--chart-sequential-3)`                                    |
| level 2 cell                       | `var(--chart-sequential-4)`                                    |
| level 3 cell                       | `var(--chart-sequential-5)`                                    |
| level 4 cell                       | `var(--chart-sequential-7)`                                    |
| text muted (axes & legend)         | `var(--text-muted)`                                            |
| text default (readout)             | `var(--text-default)`                                          |
| empty and error states             | `EmptyState` (`size="small"`, `bordered`)                      |
| spacing                            | `var(--spacing-2xs)`, `var(--spacing-xs)`, `var(--spacing-sm)` |
| shape (day and legend cells)       | `var(--shape-cell)`                                            |
| focus ring                         | `var(--ring-color)`, `var(--bg-surface)`                       |
| selected day (inset outline)       | `var(--text-default)`                                          |

## Theme gaps

| Figma variable | Temporary primitive | Follow-up |
| -------------- | ------------------- | --------- |
| _none_         | —                   | —         |

## Accessibility (WCAG 2.1 AA)

- Visible focus: a 2 px focus ring in the ring color, offset from the cell (roving `tabindex`). The selected day has its own mark, a 2 px inset outline in the default text color, so focus and selection never look the same.
- Keyboard map: `Tab` focuses the active/selected cell in the grid; `ArrowUp` / `ArrowDown` moves by 1 day; `ArrowRight` / `ArrowLeft` moves by 1 week (mirrored under `dir="rtl"` via `logicalArrowKey`); `Home` / `End` jumps to the first/last day; `Enter` / `Space` toggles selection of the focused day; `Escape` clears `selectedDate`; with no day selected the key is left to the Dialog or Drawer around the graph.
- ARIA: `role="grid"` with `aria-label` on the calendar grid, one `role="row"` per weekday, and each day a focusable `button` with `role="gridcell"`, a full localized `aria-label` (`"14 contributions on Oct 12, 2026"`) and `aria-selected` for selection; the padding days before the first and after the last day of the period are inert `aria-hidden` spacers, never cells; the selected day is announced through the page's one polite live region (`useAnnouncer`) (a focused cell already reads its own name, so focus and hover are not announced again); the grid is named by `ariaLabel`, else the locale's `Contributions`; `role="alert"` on error; `aria-busy="true"` while loading, and `Loading contributions` spoken through the page announcer (`useAnnouncer`); the empty state is read once, by its own text.
- Contrast: all intensity steps use `--chart-sequential-*` tokens and `forced-color-adjust-none` so cells remain distinguishable in light, dark, and forced-colors modes.
- `motion-reduce:transition-none` on cell transitions.
- WAI-ARIA patterns: `grid`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Internationalization

| Key                                 | English source                                                       | Override prop |
| ----------------------------------- | -------------------------------------------------------------------- | ------------- |
| `contributionGraph.roleDescription` | `contribution calendar`                                              | —             |
| `contributionGraph.label`           | `Contributions`                                                      | `ariaLabel`   |
| `contributionGraph.loading`         | `Loading contributions`                                              | —             |
| `contributionGraph.noData`          | `No activity recorded`                                               | —             |
| `contributionGraph.errorTitle`      | `Contributions didn't load`                                          | —             |
| `contributionGraph.hint`            | `Select a day to see its activity`                                   | —             |
| `contributionGraph.hintTouch`       | `Tap a day to see its activity`                                      | —             |
| `contributionGraph.less`            | `Less`                                                               | —             |
| `contributionGraph.more`            | `More`                                                               | —             |
| `contributionGraph.dayLabel`        | `{count} contribution on {date}` / `{count} contributions on {date}` | `item.label`  |
| `contributionGraph.dayZero`         | `No contributions on {date}`                                         | `item.label`  |

- Formatting: `Intl.DateTimeFormat` (short month names, short weekday names, localized cell dates) and `Intl.NumberFormat` via `useLocale()` from `ConfigProvider`.

## Right-to-left

- Layout: logical utilities only (`ms-`, `me-`, `ps-`, `pe-`, `text-start`); the grid flows along the inline axis so weeks progress right-to-left under `dir="rtl"`.
- Icons: the error icon (`az-circle-alert`) is non-directional; the empty state has no icon.
- Keyboard: `logicalArrowKey` swaps `ArrowLeft` and `ArrowRight` under `dir="rtl"` so inline-forward advances one week.
- User data: custom `item.label` text renders inside natural document flow.

## Responsive

- Container queries: the root is an inline-size container (`@container/contribution-graph`). With a fine pointer the cells grow with it, from 11 px to 18 px, so the weeks fill the width they are given (`--contribution-graph-week-count`, written by the component, sets the divisor); below 11 px the calendar sits inside an `overflow-x-auto` scroll container so all the weeks stay readable and crisp on narrow viewports. Give the root a width (it is `w-full`; in a flex row, let its wrapper grow).
- Narrow (≤ 640 px): horizontal scroll on the calendar region, which opens on the latest weeks and fades its start edge while earlier weeks are scrolled out; new `items` for the same days keep the scroll position and the focused day; the weekday names stay fixed beside it; footer readout and legend wrap cleanly. The footer is as wide as the calendar, so the legend sits under its last week.
- Touch: on a coarse pointer the cells grow from 11 px with 2 px gaps to 24 px with 4 px gaps (`--contribution-graph-cell-size`, `--contribution-graph-cell-gap`), so every day is a 24 px target (WCAG 2.5.8); tapping a cell updates the readout and selects or clears that date without hover. With no day picked the readout says `Tap a day to see its activity` on a coarse pointer and `Select a day to see its activity` otherwise (both are rendered; CSS shows the one that matches the pointer, so the server render needs no pointer check).
- Reflow: the outer component never forces page-level horizontal overflow; only the calendar strip scrolls when narrower than 52 weeks.

## Performance

- Bundle budget: `11.55 KB` gzip (the entry includes `Skeleton`, `EmptyState` and the locale composables) for `./contribution-graph` in `.size-limit.json`.
- Runtime budget: rendering a full 366-day year completes in `< 16 ms` with a single flat grid of memoized day descriptors.
- Heavy parts: none.

## Examples

- Default: full year of Azion platform contributions with selectable days.
- Loading: Skeleton placeholder while contributions load.
- Empty: empty `items` array showing the no-activity state.
- Error: the failed placeholder when contributions fail to load, with Try again through `retry`.
- Markdown: the same graph as a `<ContributionGraph>` tag in a docs page.
- Page JSON: the same graph as a scene in the marketing site's page JSON.

## Constraints — DO NOT

- Do not add props beyond the Props table above. If you need a prop that is not listed, emit `BLOCKED: missing prop <name>` and stop — do not invent.
- Do not add events beyond the Events table above. Same rule for slots and sub-components.
- Do not invent imports. Every `@aziontech/ui/*` path must exist in `packages/ui/package.json#exports`. Every relative import must resolve to a real file. Every npm package must be installed.
- Do not use HEX/RGB/HSL colors, Tailwind palette names (e.g. `bg-blue-500`), raw typography classes (e.g. `text-sm`), `any`, `@ts-ignore`, or `class` inside `defineProps`.
- Do not install or import positioning/animation libraries (`@floating-ui/*`, `popper.js`, `tippy.js`, `gsap`, `framer-motion`, `motion`, `@vueuse/motion`, `@formkit/auto-animate`, drag-drop runtimes, scroll virtualization libs). Use CSS + Vue primitives (`<Teleport>`, `<Transition>`). See `.claude/rules/dependencies.md`.
- Do not improvise animations. Every `animate-*` / `transition-*` class must come from `packages/theme/src/tokens/primitives/animations/animate.js`; every motion-bearing class pairs with `motion-reduce:*` on the same class string; no component-local `@keyframes`.
- Do not create class presets in JavaScript (`const kindClasses = {...}`, `const sharedClasses = [...]`, `const sizeClasses = {...}`, `const rootClasses = computed(...)`). Variants live on `data-*` attributes consumed by Tailwind `data-[attr=value]:`. All utilities live inline on the root element's `class` attribute. No `<style>` block, no component-local `.css`/`.scss`. See `.claude/rules/styling.md`.
- Do not inherit artifacts as-is from another design system, Figma file, library, or pre-existing `CONTRACT.md` / `README.md`. Rewrite to our conventions. See `.claude/rules/migration.md`.
- Do not add Figma references to examples. No Figma URLs or node IDs in `examples/<name>/` files or `examples.json`. The Figma link is owned by `<name>.figma.ts` (Code Connect). See `.claude/docs/COMPONENT_REQUIREMENTS.md`.
- Do not add examples beyond those `contributing/rules/naming.md` § 4 lists (`default.vue` first, one file per value of a meaning axis, one comparison file per ordered scale, one file per state the component declares), unless the spec's "Examples" section explicitly justifies the addition.
- Do not edit `.claude/docs/DESIGN.md` or `.claude/docs/COMPONENT_REQUIREMENTS.md`.
- Do not edit the root `package.json` or `.github/workflows/*`.
- Do not export composition sub-components without attaching them to the root compound (`index.ts` via `Object.assign`; vue-tsc generates `index.d.ts` — never hand-write it); the root export points at `index.ts`, and a standalone `./<name>-root` export points at the root `.vue` (tree-shaking). Do not invent overlay part names (`Trigger` / `Content`) on a component with no `data-state=open|closed`, and do not collapse a slot-shaped concern into a config-array prop. See `.claude/rules/compound-api.md`.
- Do not change `structure` after `status: approved`. To change structure, bump `spec_version` and re-author the spec.
- Do not create files outside the paths declared by your task (the orchestrator tells you exactly which files to write).
- Do not run `git` commands, `pnpm install`, or any command that changes the lockfile.
- If anything in the spec is ambiguous or contradicts the rules, emit `BLOCKED: <one-sentence reason>` and write nothing.
