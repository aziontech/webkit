# Contribution Graph

> Use ContributionGraph for a 52-week × 7-day calendar heatmap of daily activity intensity (platform contributions, deployments, builds, Copilot tasks) across a year. Each day renders as a cell shaded across five sequential intensity levels (0–4), with month and weekday axes, a hover and keyboard-focus readout, an intensity legend, and optional day selection so clicking a cell filters a sibling history list. Unlike `Tracker` (a 1D status strip of discrete severities for uptime) or `Chart` (a continuous time-series plot), `ContributionGraph` reveals weekly and seasonal cadence of daily counts at a glance.

- Import: `import ContributionGraph from '@aziontech/ui/contribution-graph'`
- Category: chart · Surface: app · Structure: monolithic
- Stability: preview. The API may still change in a minor release, named in the changelog, until the owner marks it GA.
- API as JSON: [contribution-graph.json](contribution-graph.json)

## When to use

- User profile platform contributions across a year, paired with a year-over-year selector and a `Timeline` of contribution history.
- Daily deployment, build, or AI workflow cadence over a 12-month period where streaks and active days matter.
- Any calendar-aligned daily intensity heatmap with up to 366 days where selecting a day filters activity details.

## Do

- Supply ISO date strings (`YYYY-MM-DD`) in `items`; days without an entry render as level `0` (zero activity) so the calendar grid stays continuous.
- Pass `year` (e.g. `2026`) when showing a calendar year paired with a year-over-year selector; omit `year` to render the rolling 52 weeks ending at `endDate` (or the latest item date).
- Bind `v-model:selected-date` to filter a sibling `Timeline` or list to that day, and provide a visible clear control when a date is selected.
- Always supply `ariaLabel` naming the subject and period (e.g. `"Platform contributions in 2026"`).
- Don't use it to compare amounts precisely; five intensity steps show a pattern, so put the exact numbers in a table or `StatTile`s next to it.
- Don't place it on a `Texture`; it carries `data-plain-ground`.

## Don’t

- Uptime or pass/fail severity history across discrete periods: use `tracker`.
- A continuous measured trend over time (requests/sec, latency, bandwidth): use `chart` or `spark-chart`.
- Comparing totals across named categories: use `bar-list`.
- Picking a single date or date range in a form: use `date-picker` or `date-range-picker`.
- Only layout utilities (margin, flex and grid placement, width, order, self-alignment) go on the component tag. Colors, borders, padding, typography and every other look come from the component props; put anything else on a wrapper element or inside a slot.

## Related

- [tracker](tracker.md): 1D severity strip for service uptime; `contribution-graph` is a 2D calendar grid of quantitative intensity.
- [timeline](timeline.md): chronological activity feed commonly paired below `contribution-graph` and filtered by its `v-model:selected-date`.
- [stat-tile-group](stat-tile-group.md): summary KPI strip placed above `contribution-graph` (total contributions, streaks, deployments).
- [card](card.md): the surface `contribution-graph` usually sits inside; the graph itself has no outer card chrome.

## Props

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| `items` | `ContributionGraphItem[]` | `[]` | false | Daily contribution entries (`{ date: string; count: number; level?: ContributionGraphLevel; label?: string }`). Missing days render at level 0. |
| `year` | `number` | `undefined` | false | Calendar year to display (Jan 1 – Dec 31). When omitted, displays 52 weeks ending at `endDate` or the latest item date. |
| `endDate` | `string` | `''` | false | ISO date (`YYYY-MM-DD`) ending a rolling 52-week window when `year` is omitted. |
| `showLegend` | `boolean` | `true` | false | Renders the `Less … More` intensity legend in the footer. |
| `loading` | `boolean` | `false` | false | Renders a Skeleton placeholder in place of the calendar grid. |
| `error` | `string` | `''` | false | Error message; when set, the failed placeholder (danger label, message, Try again) replaces the grid. |
| `ariaLabel` | `string` | `''` | false | Accessible name of the contribution grid. |
| `selectedDate` | `string \| null` | `null` | false | Two-way value (`v-model:selectedDate`). |

## Events

| Event | Payload | Notes |
| --- | --- | --- |
| `select` | `(event: MouseEvent \| KeyboardEvent, item: ContributionGraphDay)` | Fires when a day cell is activated by pointer click or Enter/Space. |
| `retry` | `(event: MouseEvent)` | The Try again button of the failed placeholder was pressed. The button shows only while `error` is set and the consumer listens to this event; refetch here. |

## v-model

| Model                   | Type             | Default | Emits                 | Notes                                                                                               |
| ----------------------- | ---------------- | ------- | --------------------- | --------------------------------------------------------------------------------------------------- |
| `v-model:selected-date` | `string \| null` | `null`  | `update:selectedDate` | ISO date (`YYYY-MM-DD`) of the selected day, or `null`. Clicking an already-selected day clears it. |

## States

- Load states of the chart family (decision R1-L7-1, roadmap 1.11): every state keeps the component's box, so nothing moves when data lands or fails. `loading` draws a Skeleton of the content. Empty draws a gray placeholder in the shape of the grid (gray day cells, the loading height) (`--chart-series-other` at 40% opacity, decorative and hidden from assistive tech) under a label card (No activity recorded). A failed load (`error`, `data-error`) is never shown as empty: the same placeholder carries a danger label (`contributionGraph.errorTitle`) with the `error` message under it in a `role="alert"` region, and a secondary Try again button when the consumer listens to `retry`. Not enough data: a few days draw as a few cells of the year, which is the data; there is no separate not-enough-data state. No match: the graph has no filter of its own; a page filter that matches nothing passes empty `items`, the empty state.
- Visual states: `default`, `hover` / `focus-visible` (active cell readout), `selected` (`aria-selected="true"` / `data-selected`), `loading` (Skeleton placeholder), `empty` (a gray grid placeholder with the No activity recorded label when `items` is empty and no `year` is set; with a `year` the grid renders all at level 0), `error` (failed placeholder).
- `data-loading` mirrors `loading` on the root; `data-error` is set when `error` is non-empty and not loading.
- `data-level` (`0` | `1` | `2` | `3` | `4`) on each day cell; `data-selected` when the cell matches `selectedDate`.
- Root carries `data-plain-ground` so a `Texture` beside it hides itself.

## Accessibility

- Visible focus: a 2 px focus ring in the ring color, offset from the cell (roving `tabindex`). The selected day has its own mark, a 2 px inset outline in the default text color, so focus and selection never look the same.
- Keyboard map: `Tab` focuses the active/selected cell in the grid; `ArrowUp` / `ArrowDown` moves by 1 day; `ArrowRight` / `ArrowLeft` moves by 1 week (mirrored under `dir="rtl"` via `logicalArrowKey`); `Home` / `End` jumps to the first/last day; `Enter` / `Space` toggles selection of the focused day; `Escape` clears `selectedDate`.
- ARIA: `role="grid"` with `aria-label` on the calendar grid, one `role="row"` per weekday, and each day a focusable `button` with `role="gridcell"`, a full localized `aria-label` (`"14 contributions on Oct 12, 2026"`) and `aria-selected` for selection; the padding days before the first and after the last day of the period are inert `aria-hidden` spacers, never cells; the selected day is announced through the page's one polite live region (`useAnnouncer`) (a focused cell already reads its own name, so focus and hover are not announced again); the grid is named by `ariaLabel`, else the locale's `Contributions`; `role="alert"` on error; `aria-busy="true"` while loading, and `Loading contributions` spoken through the page announcer (`useAnnouncer`); the empty state is read once, by its own text.
- Contrast: all intensity steps use `--chart-sequential-*` tokens and `forced-color-adjust-none` so cells remain distinguishable in light, dark, and forced-colors modes.
- `motion-reduce:transition-none` on cell transitions.
- WAI-ARIA patterns: `grid`. Each is checked by its shared pattern check (`src/test/patterns`) from the component test, by keyboard in left-to-right, right-to-left and on markup hydrated from a server render.

## Right-to-left

- Layout: logical utilities only (`ms-`, `me-`, `ps-`, `pe-`, `text-start`); the grid flows along the inline axis so weeks progress right-to-left under `dir="rtl"`.
- Icons: the error (`az-triangle-alert`) and empty (`az-calendar`) icons are non-directional.
- Keyboard: `logicalArrowKey` swaps `ArrowLeft` and `ArrowRight` under `dir="rtl"` so inline-forward advances one week.
- User data: custom `item.label` text renders inside natural document flow.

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

## Responsive

- Container queries: the root is an inline-size container (`@container/contribution-graph`). With a fine pointer the cells grow with it, from 11 px to 18 px, so the weeks fill the width they are given (`--contribution-graph-week-count`, written by the component, sets the divisor); below 11 px the calendar sits inside an `overflow-x-auto` scroll container so all the weeks stay readable and crisp on narrow viewports. Give the root a width (it is `w-full`; in a flex row, let its wrapper grow).
- Narrow (≤ 640 px): horizontal scroll on the calendar region, which opens on the latest weeks and fades its start edge while earlier weeks are scrolled out; the weekday names stay fixed beside it; footer readout and legend wrap cleanly. The footer is as wide as the calendar, so the legend sits under its last week.
- Touch: on a coarse pointer the cells grow from 11 px with 2 px gaps to 24 px with 4 px gaps (`--contribution-graph-cell-size`, `--contribution-graph-cell-gap`), so every day is a 24 px target (WCAG 2.5.8); tapping a cell updates the readout and selects or clears that date without hover. With no day picked the readout says `Tap a day to see its activity` on a coarse pointer and `Select a day to see its activity` otherwise (both are rendered; CSS shows the one that matches the pointer, so the server render needs no pointer check).
- Reflow: the outer component never forces page-level horizontal overflow; only the calendar strip scrolls when narrower than 52 weeks.

## Examples

Each example ships in `@aziontech/ui`: open its file for the code.

### Default

Start here to show daily activity over a year: a full year of daily Azion platform contributions. Hover or focus any day to inspect its count, and click a day to select or clear it.

File: `examples/contribution-graph/default.vue`

### States

#### Loading

Use while contributions load: a Skeleton placeholder holds the space of the calendar.

File: `examples/contribution-graph/loading.vue`

#### Empty

Use when no activity is recorded: gray day cells hold the grid's height under a neutral label when no items or year are supplied.

File: `examples/contribution-graph/empty.vue`

#### Error

Use when contributions fail to load: the gray grid carries a danger label with the message, announced as an alert, and Try again (the page listens to `retry`) loads it again.

File: `examples/contribution-graph/error.vue`

### Compositions

#### Markdown

Use to put the same graph in a docs page: `DocMarkdown` turns a `<ContributionGraph year={2026} items={[…]} />` tag into a real `ContributionGraph`. The attribute values are JSON, so a docs author copies them from the props or a page entry and never imports the component.

File: `examples/contribution-graph/markdown.vue`

#### Page JSON

Use to put the same graph in the marketing site's page JSON: `ContributionGraph` is a scene, so a band places it by name in its `scene` slot (here `console-showcase-section` with `variant: "diagram"`) and `SitePage` renders the entry with no code.

File: `examples/contribution-graph/page-entry.vue`
