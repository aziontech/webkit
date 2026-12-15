# DashboardConfigurable (`dashboard/dashboard-configurable`)

> A configurable dashboard: the reader arranges the cards. The page binds its layout, an array of id, span and height in order, to a DashboardGrid with v-model:layout; an Edit layout Button turns on the board's editing, which shows the ChartCard drag handle and resize corner on every card. A card snaps to whole columns between 3 and 12 and to a height between 280 and 720 pixels; the board is twelve columns wide from a 48rem container and one column below it. Each card keeps its title with a Hint and nothing else in its header, and shows a Tag with its span while editing. Drop a card on another or press the arrow keys on its handle to move it; the board puts focus back on the moved handle and announces every move and resize in a polite live region. Reset layout appears once the layout differs from the default. Keep the layout wherever the product stores preferences. Built from `PageHeader`, `Button`, `DashboardGrid`, `ChartCard` (with its drag handle and resize corner), `Hint`, `Tag`, `DonutChart`, `BarList` and `Chart`. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main. With `headingLevel` 2 it is a section of another page (Home): a `Subheader` h2 in place of the `PageHeader`, no boundary of its own and no Edit layout: the section keeps the default layout.

- Surface: app
- Source: `blocks/dashboard/dashboard-configurable/dashboard-configurable.vue` in `@aziontech/ui`
- MCP: `get_block("dashboard/dashboard-configurable")`
- Components: [Alert](../../components/alert.md), [BarList](../../components/bar-list.md), [Button](../../components/button.md), [Chart](../../components/chart.md), [ChartCard](../../components/chart-card.md), [DashboardGrid](../../components/dashboard-grid.md), [DonutChart](../../components/donut-chart.md), [EmptyState](../../components/empty-state.md), [Hint](../../components/hint.md), [IconButton](../../components/icon-button.md), [InputGroup](../../components/input-group.md), [PageHeader](../../components/page-header.md), [Subheader](../../components/subheader.md), [Tag](../../components/tag.md), `use-announcer`, `use-locale`, `utils/format-bytes`
- Skills: `azion-ui-data-viz`, `azion-ui-layout`, `azion-ui-states`

## Asked as

configurable dashboard; custom dashboard; drag and drop dashboard; resizable cards; edit layout; dashboard-grid; dashboard grid; dashboard builder; painel configurável; painel personalizado; reorganizar cards; rearrange cards; resize dashboard cards

A dashboard the reader arranges: they move cards, change how many columns a card spans and how tall it
is, and keep that layout. It serves readers who come back to the same page every day and care about
different cards than the default puts first. The page owns the layout (an array of id, span and
height, in order) and binds it to `DashboardGrid`, which moves, resizes, clamps and announces; the
`ChartCard` inside each `DashboardGrid.Item` provides the drag handle and the resize corner.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`.

## When to use

- Use dashboard-configurable only when each reader rearranges and resizes the cards.
- The same dashboard serves readers with different priorities, and each comes back often.
- The cards are independent: none depends on its position to make sense.
- The product has somewhere to store per-user preferences.

## When not to use

- A dashboard read once to answer one question, or one whose order tells a story: use a static
  dashboard such as `dashboard/dashboard-analytics` or
  `dashboard/dashboard-executive-summary`.
- The reader needs to add or remove widgets from a palette; this block only rearranges and resizes the
  cards it has.
- A single chart with editable settings: use `ChartCard` alone.

## Building blocks

### A. Page heading — `PageHeader`, `Subheader` (required)

Title `Traffic overview` and one sentence on what the page shows, over the rest of the page in the standard
`layout-column`. As a page (`headingLevel` 1, the default) the title is the `PageHeader` h1 and the block carries
its own `layout-boundary`. As a section of another page (`headingLevel` 2, as under the panels of
`dashboard/dashboard-home`) the title is a `Subheader` h2 and the block takes the host page's column, with no
boundary of its own, so the host keeps the page's one h1. A section shows the default layout and has no
layout controls: the reader arranges the cards on the dashboard's own page.

### B. Edit layout, Done and Reset layout — `Button` (required)

`Edit layout` (outlined) turns editing on and becomes `Done` (primary) with `aria-pressed` reflecting
the mode. `Reset layout` (transparent) appears only once the layout differs from the default. While
editing, one line of help sits beside the buttons: how to drag, resize and use the keyboard.

### C. Grid — `DashboardGrid` (required)

`v-model:layout` binds the page's layout; `editing` follows the mode button. The bounds are set once
on the board: whole columns between 3 and 12, a height between 280 and 720 pixels. One `DashboardGrid.Item`
per layout entry, keyed and labelled by the card title, so the board announces `Requests over time
moved to position 2 of 6.` and `… resized to 6 of 12 columns.` and puts focus back on the moved
handle. The board is twelve columns from a 48rem container and one column below it.

### D. Cards — `ChartCard` (required)

Inside a `DashboardGrid.Item` the card takes its span, height and bounds from the board and shows its handles
only while the board is editing, so it carries no size props or drag events of its own. The header
holds `ChartCard.DragHandle` and the card `ChartCard.ResizeHandle`, each with an `aria-label` naming
the card (`Move Requests over time`, `Resize Requests over time`). The header keeps only the title and
its hint; no menus or toggles compete with the handles.

### E. Card definitions — `Hint` (required)

One sentence beside each title that defines the metric.

### F. Span while editing — `Tag` (required in edit mode)

Shows the card's span (`6/12`) in the header controls while editing, so a resize has a visible result
without counting grid lines.

### G. Split cards — `DonutChart` (optional)

A share of a whole (for example requests by region). Renders its own loading and empty state inside
the card.

### H. Ranked cards — `BarList` (optional)

A ranked list sorted descending (top sources). Renders its own loading and empty state.

### I. Time series cards — `Chart` (optional)

Bars, area or line over time. All time series share one `active-index`, so hovering a moment moves the
crosshair on every card. A legend with totals appears only when a card has more than one series.

### J. Load failure — `Alert` (required)

When `error` is set, one danger `Alert` under the page heading says `Couldn't load <page>.` followed by the message, with Retry, which emits `retry`. Every region keeps its header and shows a quiet gray band in place of its content, with no words: the one page alert carries the message (OD-1129-10), and each tile shows a dash over a neutral `Couldn't load` band, so one failed request reads as one problem instead of a wall of red banners.

### K. Move up and Move down — `IconButton` (required in edit mode on one column)

Below `@3xl` of the grid the board is one column, so the span tags and the resize handle hide, and
each card offers ghost Move up and Move down buttons in place of the drag handle: native drag and
drop does not work with touch. Each move is announced through `useAnnouncer`, the page's one polite live region.

### L. Empty dashboard — `EmptyState` (required)

When no series has data yet, one bordered page-level `EmptyState` replaces the grid: `No requests yet`, what fills the board, and `Create application` as the next step. Tiles that are truly zero print `0`; a dash stays only where nothing was reported.

## Data

The block takes its series through props and emits every change; it fetches nothing. `ConfigurableDashboardProps` and `ConfigurableDashboardSeries` are exported from `dashboard-configurable.vue`, and `sample.ts` holds the sample period the block renders when a data prop is left out (and never while `loading` or `error` is set). The layout is a model, so the page can save it per user.

| Prop              | Type                          | What it does                                                                                                                            |
| ----------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `periods`         | `string[]`                    | The interval names of the time charts, oldest first.                                                                                    |
| `series`          | `ConfigurableDashboardSeries` | The series of each chart card, by card (`requests`, `regions`, `transfer`, `errors`, `latency`). A card left out shows its empty state. |
| `sources`         | `BarListItem[]`               | The services ranked in Top sources. `[]` shows its empty state.                                                                         |
| `loading`         | `boolean`                     | The period is loading; every card shows its skeleton.                                                                                   |
| `error`           | `string`                      | Why the period could not load; one danger `Alert` under the heading shows it with Retry, and the regions show a quiet gray band         |
| `headingLevel`    | `1 \| 2`                      | `1` (default) is a page: `PageHeader` and its own boundary. `2` is a section of the page that holds it: a `Subheader`, no boundary.     |
| `v-model:layout`  | `DashboardGridLayoutItem[]`   | The order, span and height of the cards; defaults to the built-in layout, which Reset layout restores.                                  |
| `labels`          | `ConfigurableDashboardLabels` | Copy that replaces the English defaults, key by key.                                                                                    |
| `v-model:editing` | `boolean`                     | Edit mode (handles, resize corners, span tags and the help line); default `false`.                                                      |

| Event            | Payload   | When                                                               |
| ---------------- | --------- | ------------------------------------------------------------------ |
| `retry`          | `(event)` | Retry in the page's error alert.                                   |
| `update:layout`  | `(value)` | A card was moved or resized, or Reset layout restored the default. |
| `update:editing` | `(value)` | Edit layout or Done.                                               |

To go live, render the block from a page that owns the request and the saved layout:

```vue
<script setup lang="ts">
  import DashboardConfigurable from './dashboard-configurable.vue'

  const { data, pending, error, refresh } = useTrafficOverview()
  const layout = useSavedLayout('traffic-overview')
</script>

<template>
  <DashboardConfigurable
    v-model:layout="layout"
    :periods="data?.periods ?? []"
    :series="data?.series ?? {}"
    :sources="data?.sources ?? []"
    :loading="pending"
    :error="error ? 'Check your connection and retry.' : ''"
    @retry="refresh"
  />
</template>
```

Then delete `sample.ts` and its import.

## Do

- Keep the layout as data (id, span, height, order) owned by the page, bind it to `DashboardGrid`, and persist
  it wherever the product stores preferences.
- Give every `DashboardGrid.Item` the card title as its `label`; it is what moves and resizes announce.
- Announce a reset yourself with `useAnnouncer` (`Layout reset to the default.`); the board
  announces only what it did.
- Keep every card at its place and size in loading and partly empty states, so the reader can arrange it
  before data arrives.

## Don't

- Don't show handles outside edit mode; a dashboard that can be dragged by accident is worse than a static one.
- Don't let a card shrink below a span where its content stops reading (3 columns here).
- Don't put card menus, toggles or exports in the header; they conflict with the drag handle.
- Don't hide Reset layout behind a menu once the layout is customized.

## Copy

- **Translate or reword through `labels`:** every string lives in `configurable-copy.ts`; pass `labels` with any key (`{ editLayout: 'Editar layout' }`) to replace it.
- **Title:** `Traffic overview`. **Description:** `Requests, regions, errors and response time for the period, in the layout you set.`
- **Mode button:** `Edit layout`, then `Done`. Never `Save`; changes apply as they happen.
- **Reset:** `Reset layout`.
- **Help line:** two short sentences on how, no layout positions. `Drag a card by its handle to move it, or by its corner to resize it. Focus a handle to use the arrow keys.`
- **Handle labels:** verb plus card title. `Move Requests over time`, `Resize Requests over time`.
- **Announcements:** full sentences with a period. `Layout reset to the default.`
- **Empty state:** `No requests yet` / `Metrics appear here once a service serves requests.` for one card; the page-level one says what fills the page and offers Create application.

## Accessibility

- The drag handle moves a card with the arrow keys; the resize corner changes span with Left and Right and height with Up and Down (`DashboardGrid` handles both and mirrors them under right-to-left).
- Focus returns to the moved card's handle after a reorder.
- `DashboardGrid` announces every move and resize in its own polite live region; the page announces the reset and the menu moves through `useAnnouncer`, never through a live region of its own.
- The board is a list named `Traffic overview cards`, one item per card.
- `Edit layout` exposes its mode with `aria-pressed`.
- Charts carry an `aria-label` equal to the card title.

## States

- Default: the arranged dashboard, read-only (`v-model:layout`).
- Editing: `v-model:editing` is `true`; handles and resize corners on every card, span tags in the headers, help line visible.
- Loading: `loading` is set; every chart renders its own `Skeleton` inside its card; the layout holds its shape.
- Empty: nothing recorded yet (`series` is `{}`, `sources` is `[]`); one bordered page-level `EmptyState` (`No requests yet`, with Create application as the next step) replaces the grid and the layout controls, instead of the same empty state in every card. A card left empty while others have data keeps its place and size and shows its own empty state.
- Error: `error` is set; one danger `Alert` under the heading names what did not load, carries the message and offers Retry; tiles show a dash over a quiet band and every region keeps its header over a quiet gray band

## Related

- `dashboard/dashboard-analytics`: the static version of the same cards.
- `dashboard/dashboard-home`: Home, which takes this dashboard as a section in its default slot (`headingLevel` 2).
- `dashboard/dashboard-analytics`: a fixed dashboard when the order tells the story.
- `DashboardGrid`: the grid component: layout model, bounds, reorder, resize and announcements.
- `ChartCard`: the card inside each item, with the drag handle and resize corner.

## Variants

- `Default` — primary (the files below)
- `Editing` — Edit mode. Drag a card by its handle onto another to swap their order, or drag its corner to change the span and the height. Focus the handle and use the arrow keys to move a card, or focus the corner and use Left and Right for the span, Up and Down for the height.
- `Loading` — While the data loads, every chart renders its own Skeleton inside its card, so the layout holds its shape.
- `Empty` — Nothing recorded yet. One bordered page-level EmptyState, No requests yet with Create application as the next step, replaces the grid and its layout controls instead of repeating the same empty card six times.
- `Error` — The request for the cards failed: one danger `Alert` under the page heading names what did not load and offers Retry; the tiles read as dashes over a quiet band and every card keeps its header over a quiet gray band with no words.

Each variant is the same screen in another state: `get_block("dashboard/dashboard-configurable", { variant })`, or the file under `blocks/dashboard/dashboard-configurable/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add dashboard/dashboard-configurable`.

- `blocks/dashboard/dashboard-configurable/dashboard-configurable.vue` (`Default`)
- `blocks/dashboard/dashboard-configurable/sample.ts`
- `blocks/dashboard/dashboard-configurable/configurable-copy.ts`
- `blocks/dashboard/dashboard-configurable/use-dashboard-configurable.ts`
- `blocks/dashboard/dashboard-configurable/parts/layout-controls.vue`
- `blocks/dashboard/dashboard-configurable/parts/dashboard-card.vue`
