# DashboardSwitcher (`dashboard/dashboard-switcher`)

> One page that switches between the dashboards of an account, grouped in a Select, over a shared period or the quarter of the ones that own it. Use it as the hub when there are several dashboards. For a single one, use its own block, such as `dashboard/dashboard-analytics`.

- Surface: app
- Source: `blocks/dashboard/dashboard-switcher/dashboard-switcher.vue` in `@aziontech/ui`
- MCP: `get_block("dashboard/dashboard-switcher")`
- Components: [Alert](../../components/alert.md), [BarList](../../components/bar-list.md), [Chart](../../components/chart.md), [ChartCard](../../components/chart-card.md), [EmptyState](../../components/empty-state.md), [Hint](../../components/hint.md), [IconButton](../../components/icon-button.md), [PageHeader](../../components/page-header.md), [Select](../../components/select.md), [Skeleton](../../components/skeleton.md), [StatTile](../../components/stat-tile.md), [ToggleGroup](../../components/toggle-group.md), [Tooltip](../../components/tooltip.md), `use-locale`, `utils/format-bytes`
- Skills: `azion-ui-data-viz`, `azion-ui-states`, `azion-ui-navigation`

## Asked as

dashboards; dashboard switcher; dashboards hub; dashboard picker; choose a dashboard; observability dashboards; switch dashboard; shared period select; painéis; seletor de painel; trocar de painel; tableros; selector de tablero

The dashboards hub. The reader comes here to look at one of several prepared views of the account (traffic, usage, edge health, threats, business figures, or a layout of their own) without hunting for each page in the navigation. One control picks the dashboard, one shared period scopes it, and the body under them is the chosen dashboard. Switching keeps the period, so comparing traffic and threats over the same 7 days is two clicks.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`.

## When to use

- An account has several dashboards that share one time scope, and the reader moves between them often.
- The set mixes platform, security and business views, so a grouped list beats a long navigation menu.
- Some dashboards report on their own calendar (a quarter, a billing cycle) and must say so instead of following the shared period.

## When not to use

- A single dashboard with its own page: use the dashboard block directly (`dashboard/dashboard-analytics`, `dashboard/dashboard-security`, and the rest of `dashboard`).
- A dashboard the reader arranges by hand: use `dashboard/dashboard-configurable` (it is the body of the Custom entry).
- An overview of the whole account with resources and recent activity: use `dashboard/dashboard-home`.

## Pick the dashboard by the shape of the data

| Data shape | Block |
| --- | --- |
| Traffic volume and quality over one period (requests, status codes, hosts) | `dashboard/dashboard-analytics` |
| Consumption per product or project against the previous period | `dashboard/dashboard-analytics` (Usage) |
| Blocked vs allowed requests, attack categories, source IPs | `dashboard/dashboard-security` |
| Each request of known actors with the rule that decided it | `dashboard/dashboard-security` (ByActor) |
| Open alerts to triage by severity | `dashboard/dashboard-alerts` |
| Items waiting for a verdict from an asynchronous analysis | `dashboard/dashboard-scan-results` |
| One total split into categories over time | `dashboard/dashboard-breakdown` |
| Many signals rolled up into one banded score | `dashboard/dashboard-health-score` |
| Real-user web vitals | `dashboard/dashboard-health-score` (RealUser) |
| Latency percentiles, error rates and live state per service | `dashboard/dashboard-service-monitoring` |
| Cards each reader rearranges and resizes | `dashboard/dashboard-configurable` |
| The account's landing overview | `dashboard/dashboard-home` |
| A one-page roll-up of business KPIs for leadership | `dashboard/dashboard-executive-summary` |
| Several of these behind one picker and one shared period | `dashboard/dashboard-switcher` |

## Building blocks

### A. Page heading — `PageHeader` (required)

Title `Dashboards` and one sentence that says what the views cover. The heading holds no action; the controls row below does.

### B. Dashboard picker — `Select` (required)

A medium ghost `Select` (it sits in a row of outlined controls), a fixed `--container-3xs` wide from `sm` (full width below), with a muted chart icon in the trigger's `leading` slot and `aria-label="Dashboard"` on the trigger. Options are grouped with `Select.Group`: Platform, Security, Business, then Yours for the reader's own layout. `displayValue` prints the dashboard name, never its id.

### C. Shared period — `Select` (required)

A medium bordered `Select` beside the picker, with `aria-label="Period"` on the trigger and the periods Last hour, Last 24 hours, Last 7 days and Last 30 days; `displayValue` prints the period name. Picking a period applies it at once. Hidden for a dashboard that owns its period. The period is a control of its own, never a `FilterMenu` field or a chip, and never a ghost `Select`.

### D. Own period — `ToggleGroup` (optional)

When the chosen dashboard owns its period (Executive summary, Spend, Project status), a medium quarter `ToggleGroup` labelled `Quarter` takes the period's place, so the reader always sees what the figures cover.

### E. Refresh — `IconButton`, `Tooltip` (required)

An outlined medium `IconButton` at the end of the row, named Refresh by its `Tooltip` and `aria-label`; it emits `refresh` and shows `loading` while the parent refetches (`loading` with `data` already shown).

### F. Dashboard body — `StatTile`, `Hint`, `ChartCard`, `Chart`, `BarList`, `Alert` (required)

The chosen dashboard, keyed by its id so switching remounts it: four `StatTile`s with a `Hint` each, the delta read against the comparison period (`vs previous 24 hours`, or `vs previous quarter`), then a `ChartCard` spanning 8 of 12 columns with the dashboard's `Chart` (stacked bars, areas or lines, a `Chart.Tooltip total` when it has more than one series, and a legend with totals) and a `ChartCard` spanning 4 with a ranked `BarList`. When the body fails to load, one danger `Alert` under the page heading offers Try again, and each card keeps its header over a quiet gray band with no words. Each body here is a placeholder: in an app, render the matching dashboard block in its place (the bodies of `dashboard-analytics`, `dashboard-security`, `dashboard-scan-results`, `dashboard-breakdown` and the rest), and render `dashboard-configurable` for the Custom entry under Yours. Don't ship the placeholder bodies as the real dashboards.

### G. No dashboards — `EmptyState`, `Skeleton` (required)

With no `views`, one `EmptyState` (`No dashboards yet`) takes the place of the controls and the body. While the views load, one `Skeleton` holds that place.

## Data

The block takes its views and the selected view's data through props and emits every action; it fetches nothing. `DashboardSwitcherView`, `DashboardSwitcherFigure`, `DashboardSwitcherData`, `DashboardSwitcherFigureValue`, `DashboardSwitcherPeriod`, `DashboardSwitcherQuarter`, `DashboardSwitcherFormat`, `DashboardSwitcherMarkForm` and `DashboardSwitcherProps` are exported from `dashboard-switcher.vue`. A data prop left out shows the empty state, never sample data; `sample.ts` holds sample records for the previews, and only the variants import it.

| Prop / model | Type | What it does |
| --- | --- | --- |
| `views` | `DashboardSwitcherView[]` | The dashboards in the picker, grouped by `group`, each with its figures, chart and breakdown titles and formats. Left out or `[]`, the page says there are no dashboards yet. |
| `data` | `DashboardSwitcherData` | The selected view's figure values by id, chart labels and series, and breakdown bars for the period. |
| `loading` | `boolean` | A request is in flight. With no `data` it is the first load (Skeletons); with `data` it is a refetch. |
| `error` | `string` | Why the period could not load; one danger `Alert` under the heading shows it with Try again, and the regions show a quiet gray band |
| `labels` | `DashboardSwitcherLabels` | Copy that replaces the English defaults, key by key (`switcher-copy.ts`). |
| `v-model:view` | `string` | The selected view's `value`. Defaults to `traffic`; a value `views` does not hold shows the first view. |
| `v-model:period` | `DashboardSwitcherPeriod` | The shared period, bound to the Period `Select`. Defaults to `24h`. |
| `v-model:quarter` | `DashboardSwitcherQuarter` | The quarter of a view that owns its period. Defaults to `q4`. |

| Event | Payload | When |
| --- | --- | --- |
| `refresh` | `(event)` | Refresh at the end of the controls. |
| `retry` | `(event)` | Try again in the page's error alert. |

To go live, render the block from a page that owns the request and refetch when the view, the period or the quarter changes:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import { dashboards, useDashboard } from '@/api'
  import DashboardSwitcher, {
    type DashboardSwitcherPeriod,
    type DashboardSwitcherQuarter
  } from './dashboard-switcher.vue'

  const view = ref('traffic')
  const period = ref<DashboardSwitcherPeriod>('24h')
  const quarter = ref<DashboardSwitcherQuarter>('q4')
  const { data, pending, error, refresh } = useDashboard(view, period, quarter)
</script>

<template>
  <DashboardSwitcher
    v-model:view="view"
    v-model:period="period"
    v-model:quarter="quarter"
    :views="dashboards"
    :data="data?.view === view ? data : undefined"
    :loading="pending"
    :error="error ? 'Check your connection and retry.' : ''"
    @refresh="refresh"
    @retry="refresh"
  />
</template>
```

`useDashboard` returns the `view` its `data` belongs to. The block draws whatever `data` it holds under the selected view's titles and formats, so a switch must drop the last view's data (the body shows Skeletons), while a new period or Refresh keeps it on screen until the answer lands.

The page never imports `sample.ts`, so you may delete it once your data is in place.

## Do

- Keep the period when the reader switches dashboards; reset only the hover state.
- Load the body on a switch (Skeletons in the final boxes) and refetch it on a period change or Refresh (previous render held), so the controls never jump.
- Hide the shared period for a dashboard that owns its own, and show that dashboard's control in the same place.

## Don't

- Don't list the dashboards as tabs; twelve views in four groups need the grouped picker.
- Don't offer a period that the body ignores.
- Don't put a second period control inside a card.

## Copy

- **Translate or reword through `labels`:** every string lives in `switcher-copy.ts`; pass `labels` with any key (`{ refresh: 'Atualizar' }`) to replace it.
- **Title:** `Dashboards`.
- **Description:** one sentence on what the views cover. `Traffic, security and business views across every workload, plus a layout of your own.`
- **Groups:** one word. `Platform`, `Security`, `Business`, `Yours`.
- **Dashboard names:** a noun phrase in sentence case. `Edge health`, `Funnel and cohorts`.
- **Period:** `Last hour`, `Last 24 hours`, `Last 7 days`, `Last 30 days`.
- **Comparison:** `vs previous 24 hours`, `vs previous quarter`.

## Accessibility

- The picker trigger is named `Dashboard`; the controls sit in a section labelled `Dashboard controls`, the body in a section named after the dashboard, with `aria-busy` while it loads or refetches.
- The period trigger is named `Period` and reads the applied period.
- Refresh is an icon-only button with `aria-label="Refresh"`.

## States

- No dashboards: `views` left out or `[]`; one `EmptyState` says there are no dashboards yet and the controls hide. While `loading` without `views`, one `Skeleton` holds the place.
- Default: Traffic over the last 24 hours.
- OwnPeriod: `v-model:view` set to Executive summary; the shared Period `Select` is hidden and the quarter `ToggleGroup` shows.
- Loading: `loading` with no `data`; tiles, chart and list render their Skeletons.
- Error: `error` is set; one danger `Alert` under the heading names what did not load, carries the message and offers Try again; tiles show a dash over a `Could not load` band (each `StatTile` takes the `error`) and every region keeps its header over a quiet gray band
- Empty: `data` with no series and no bars; the tiles show dashes, the chart and the ranked list show their empty state (`No data in this period`).
- Refetching: `loading` while `data` is shown, after a period change or Refresh; the chart holds the previous render at reduced opacity and Refresh shows its spinner.

## Related

- `dashboard/dashboard-configurable`: the Custom entry, laid out by the reader.
- `dashboard/dashboard-analytics` (Default and Usage), `dashboard/dashboard-security`: the Traffic, Usage and Threats bodies on their own pages.
- `dashboard/dashboard-home`: the account overview.

## Variants

- `Default` — primary (the files below)
- `OwnPeriod` — Use for a dashboard that reads quarters: mark its view `ownPeriod`, and a quarter toggle replaces the period.
- `Loading` — Use while the selected dashboard loads: pass `views` and `loading`. The controls stay usable.
- `Error` — Use when the selected dashboard could not load: pass the message in `error`, and answer `retry`.
- `Empty` — Use when the period has no data: the tiles read as dashes and the controls stay to widen the period.

Each variant is the same screen in another state: `get_block("dashboard/dashboard-switcher", { variant })`, or the file under `blocks/dashboard/dashboard-switcher/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add dashboard/dashboard-switcher`, or read every file on [dashboard-switcher/code.md](dashboard-switcher/code.md).

- `blocks/dashboard/dashboard-switcher/dashboard-switcher.vue` (`Default`)
- `blocks/dashboard/dashboard-switcher/sample.ts`
- `blocks/dashboard/dashboard-switcher/switcher-copy.ts`
- `blocks/dashboard/dashboard-switcher/use-dashboard-switcher.ts`
- `blocks/dashboard/dashboard-switcher/parts/switcher-charts.vue`
- `blocks/dashboard/dashboard-switcher/parts/switcher-controls.vue`
- `blocks/dashboard/dashboard-switcher/parts/switcher-figures.vue`
