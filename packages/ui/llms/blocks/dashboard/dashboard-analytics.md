# DashboardAnalytics (`dashboard/dashboard-analytics`)

> Traffic over one period: KPI tiles, time charts, requests by country and a top hosts table, all moved by one Period Select. Use it for volume and quality of traffic, or for usage per project. For latency and live service health use `dashboard/dashboard-service-monitoring`.

- Surface: app
- Source: `blocks/dashboard/dashboard-analytics/dashboard-analytics.vue` in `@aziontech/ui`
- MCP: `get_block("dashboard/dashboard-analytics")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Chart](../../components/chart.md), [ChartCard](../../components/chart-card.md), [DataTable](../../components/data-table.md), `DataTablePagination`, [DateRangePicker](../../components/date-range-picker.md), `DialogContent`, `DialogDescription`, [Dialog](../../components/dialog.md), `DialogTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Hint](../../components/hint.md), [IconButton](../../components/icon-button.md), [Link](../../components/link.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), [PageTabs](../../components/page-tabs.md), `PanelBody`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [Select](../../components/select.md), [Spinner](../../components/spinner.md), [StatTile](../../components/stat-tile.md), [StatTileGroup](../../components/stat-tile-group.md), [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Toast](../../components/toast.md), [ToggleGroup](../../components/toggle-group.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-collection`, `use-locale`, `use-time-range`, `utils/clipboard`, `utils/csv`, `utils/format-bytes`
- Skills: `azion-ui-data-viz`, `azion-ui-tables`, `azion-ui-states`

## Asked as

42 request phrases: [dashboard-analytics/api.md](dashboard-analytics/api.md#asked-as).

The page a developer or operator opens to see how much traffic their services handled and how well they handled it: requests, data transferred, success rate and server errors for the period, then the charts and the table that explain those totals. Every tile, chart and the table read the same period, so one change of range moves every region together. It is the reference grammar for the other dashboards: KPI row first, a 12-column grid of `ChartCard`s below, one shared card header.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`.

## When to use

- Use dashboard-analytics for KPI tiles, charts and a table over one shared period: Traffic (requests, status codes) by default, Usage for consumption per product or project.
- The reader monitors volume and quality of traffic (requests, bytes, status codes) over a period.
- Several metrics share one time window and one set of dimensions (host, country, status code).
- The reader needs to move from a total to the breakdown and then to the rows behind it.

## When not to use

- Latency percentiles and live service health with an alert rail: use `dashboard/dashboard-service-monitoring`.
- Blocked and allowed requests and the rules behind them: use `dashboard/dashboard-security`.
- The reader arranges the cards themselves: use `dashboard/dashboard-configurable`.
- Money split by category over time: use `dashboard/dashboard-breakdown`.
- Real-user web vitals or one banded score: use `dashboard/dashboard-health-score`.

## Building blocks

- A. Page heading and period — `PageHeader`, `Select` (required)
- B. KPI row — `StatTileGroup`, `StatTile` (required)
- C. Metric definitions — `Hint` (required)
- D. Cards — `ChartCard` (required)
- E. Aggregation and variation — `Tag` (required)
- F. Line or Bar — `ToggleGroup` (optional)
- G. Control labels — `Tooltip` (required)
- H. Expand — `IconButton`, `Dialog`, `DialogContent`, `PanelHeader`, `DialogTitle`, `DialogDescription`, `PanelBody` (optional)
- I. More options — `DropdownMenu`, `toast` (optional)
- J. Charts — `Chart` (required)
- K. Table filter — `PropertyFilter` (optional)
- L. Top hosts — `DataTable` (required)
- M. Empty regions — `EmptyState`, `ListState` (required)
- N. Product and period — `PageHeader` (optional)
- O. Sub-dashboards and breakdowns — `ToggleGroup`, `PropertyFilter`, `DataTable`, `EmptyState` (optional)
- P. Overview landing — `StatTile`, `ChartCard`, `IconButton`, `Tooltip` (optional)
- Q. Usage — `StatTile`, `ChartCard`, `Chart`, `DataTable`, `Hint`, `PropertyFilter`, `EmptyState` (optional)
- R. Failure — `Alert` (required)

What each part takes: [dashboard-analytics/api.md](dashboard-analytics/api.md#building-blocks).

## Data

The block takes its figures through props and emits its actions; it fetches nothing. `AnalyticsDashboardProps` and the record types (`AnalyticsDashboardKpis`, `AnalyticsDashboardCountry`, `AnalyticsDashboardHost`, `AnalyticsDashboardChanges`, `AnalyticsDashboardRange`) are exported from `dashboard-analytics.vue`. A data prop left out shows the empty state, never sample data; `sample.ts` holds sample records for the previews, and only the variants import it. The tile formats stay in the SFC; every string (tile labels and hints, card titles, period options, column headers, menus, toasts, empty states) is in `analytics-copy.ts`.

| Prop | Type | What it does |
| --- | --- | --- |
| `v-model:period` | `string` | The selected period (`1h`, `24h`, `7d`, `30d`); defaults to `24h`. Refetch when it changes. |
| `kpis` | `AnalyticsDashboardKpis` | The value, delta and sparkline (`(number \| null)[]`, `null` is a gap) of each tile, keyed by tile id; a tile left out reads as a dash. `{}` is empty. |
| `intervals` | `ChartLabel[]` | One label per interval of the two time series (a string, a number or a `Date`). |
| `requestSeries` | `ChartSeries[]` | The Requests over time series. |
| `statusSeries` | `ChartSeries[]` | The Status codes series, one per status class. |
| `countries` | `AnalyticsDashboardCountry[]` | The Requests by country bars, top countries first. |
| `hosts` | `AnalyticsDashboardHost[]` | The Top hosts rows; searched, sorted and paged in the browser. |
| `changes` | `AnalyticsDashboardChanges` | The change tags of the two time-series cards, in percent; `null` hides a tag. |
| `range` | `AnalyticsDashboardRange` | The period's window as ISO timestamps, written into the query each card menu copies. Left out, the selected period counted back from now. |
| `defaultExpanded` | `AnalyticsDashboardCardId \| ''` | The card whose expanded dialog is open on first render. |
| `loading` | `boolean` | The period is loading: every tile, chart and the table hold a `Skeleton`, Expand and Download CSV disable. |
| `error` | `string` | Why the period could not load; one danger `Alert` under the heading shows it with Try again, and the regions show a quiet gray band |
| `refetching` | `boolean` | The period is reloading over figures already shown: the data stays and every chart holds its previous render at reduced opacity. |
| `defaultSearch` | `string` | The free-text filter token Top hosts opens with. |
| `eventsHref` | `string` | The Events page for the period on screen; shows View in Events before the Period `Select`. Left out, it is hidden. |
| `labels` | `AnalyticsDashboardLabels` | Copy that replaces the English defaults, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `update:period` | `(value)` | The Period `Select` changed. |
| `retry` | `(event)` | Try again in the page's error alert. |

**Metrics (`parts/metrics-page.vue`).** The Metrics page takes its data the same way; `MetricsPageData`, `MetricsEventsFilters` and `useMetricsFigures` are exported from `metrics-figures.ts`, and the `Product` and `Period` shapes from `metrics-data.ts`. Left out, `products` and `periods` are the built-in catalog, `filterProperties` hides the filter bar, and `data` leaves the tiles as dashes and the charts empty. `sample-metrics.ts` holds the sample data the variants pass; you may delete it.

| Prop / model | Type | What it does |
| --- | --- | --- |
| `products` | `Product[]` | The product tabs, each with its tiles (`description` is the tile Hint), panels (`hint` is the card Hint) and dashboards. |
| `periods` | `Period[]` | The Period `Select` entries, each with its interval labels and comparison label. |
| `data` | `MetricsPageData` | What the page loaded for the product, dashboard and period on screen: `labels`, `tiles` (value, delta, trend per tile id), `panels` (`ChartSeries[]` per panel id), `breakdowns` (rows per breakdown id). A tile or panel left out reads as a dash or an empty chart. |
| `filterProperties` | `FilteringProperty[]` | The fields of the filter bar; `[]` hides it. |
| `customRange` | `boolean` | Adds `Custom range` to the Period `Select`. |
| `loading`, `error` | `boolean`, `string` | Skeletons while the first figures load (a reload over `data` dims the charts instead); one danger `Alert` with Try again under the header. |
| `v-model:product` | `string` | The product tab; `applications` by default. |
| `v-model:view` | `string` | The product dashboard; back to `overview` when the product changes. |
| `v-model:period` | `string` | The period key, `custom` for a custom range. |
| `v-model:range` | `DateRangeValue \| null` | The custom range, absolute. |
| `v-model:filters` | `PropertyFilterQuery` | The filter bar tokens. |

| Event | Payload | When |
| --- | --- | --- |
| `view-events` | `(event, filters)` | View in Events; `filters` is a `MetricsEventsFilters` of the slice shown. |
| `retry` | `(event)` | Try again in the page's error alert. |

**Overview landing (`parts/overview-page.vue`).** Its data type, `OverviewPageData`, is exported from `metrics-figures.ts`. It emits `refresh (event)` from the page heading and `retry (event)` from the error alert.

| Prop / model | Type | What it does |
| --- | --- | --- |
| `data` | `OverviewPageData` | The `labels`, `tiles` and `panels` of the period. A tile or card left out reads as a dash or an empty chart. |
| `periods` | `Period[]` | The Period `Select` entries. Left out, the four built-in periods. |
| `refetching` | `boolean` | The period is reloading over figures already shown; the charts dim. |
| `loading` | `boolean` | The first load of the period; every card holds a skeleton. |
| `error` | `string` | Why the period could not load: an alert with Try again, figures as dashes and quiet bands in the cards. Empty hides it. |
| `labels` | `AnalyticsDashboardLabels` | Copy that replaces the English defaults, key by key. |
| `v-model:period` | `string` | The selected period; refetch when it changes. Defaults to `24h`. |

**Usage (`parts/usage-page.vue`).** The record types are exported from `usage-figures.ts`. Anything left out reads as a dash or shows its empty state. It emits `retry (event)` from the error alert.

| Prop / model | Type | What it does |
| --- | --- | --- |
| `figures` | `UsageFigures` | The value, change and trend of each usage tile, by tile id. |
| `comparison` | `UsageComparison` | This period against the previous one: `labels`, `series` and the `delta` of the card tag (`null` hides it). |
| `ranking` | `UsageSeries` | The projects that used the most: `labels` and `series`. |
| `projects` | `UsageProject[]` | The usage per project rows; searched, sorted and paged in the browser. |
| `range` | `PeriodRange` | The period's window, written into the copied queries. Left out, the selected period counted back from now. |
| `loading` | `boolean` | The first load of the period; every card holds a skeleton. |
| `error` | `string` | Why the period could not load: an alert with Try again, figures as dashes and quiet bands in the cards. Empty hides it. |
| `labels` | `AnalyticsDashboardLabels` | Copy that replaces the English defaults, key by key. |
| `v-model:period` | `string` | The selected period; refetch when it changes. Defaults to `24h`. |

The queries the card menus copy run as-is against the Azion Real-Time Metrics API (`POST /v4/metrics/graphql`). What the API expects, so a live page asks for the right shapes:

| Card | Query | Maps to |
| --- | --- | --- |
| Requests over time | `workloadMetrics(aggregate: { sum: requests }, groupBy: [ts], orderBy: [ts_ASC]) { ts sum }` | `requestSeries` |
| Status codes | `workloadMetrics(aggregate: { sum: requests }, groupBy: [ts, status], orderBy: [ts_ASC]) { ts status sum }` | `statusSeries` |
| Requests by country | `workloadMetrics(aggregate: { sum: requests }, groupBy: [geolocCountryName], orderBy: [sum_DESC]) { geolocCountryName sum }` | `countries.country` |
| Top hosts | `workloadMetrics(aggregate: { sum: requests }, groupBy: [host, configurationId], orderBy: [sum_DESC]) { host configurationId sum }` | `hosts`: `host`, `service` (the configuration's name, or its id) |

- Every query takes `limit` and `filter: { tsRange: { begin, end } }`; an aggregate needs `groupBy`, and a ranked list orders by the aggregate (`sum_DESC`), never by the measured field (`requests_DESC` is rejected).
- Timestamps are ISO 8601 in UTC **without** the trailing `Z` (`2026-11-13T11:00:00`); the block strips a `Z` and milliseconds from `range` before it writes the query.
- `resample: { function: sum, points: 96 }` returns a fixed number of points for a time series, so a long period does not come back as thousands of rows.
- One query returns at most 10,000 rows (`limit: 10000`).
- Data transferred is `aggregate: { sum: bytesSent }`; the Functions product reads `functionsMetrics` (`sum: invocations`) and Edge DNS reads `idnsQueriesMetrics`.

Copy query and Download CSV run in the browser on the figures the block holds. To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import { ref } from 'vue'

  import { useWorkloadMetrics } from '@/api'
  import DashboardAnalytics from './dashboard-analytics.vue'

  const period = ref('24h')
  const { data, pending, error, refresh } = useWorkloadMetrics(period)
</script>

<template>
  <DashboardAnalytics
    v-model:period="period"
    :kpis="data?.kpis ?? {}"
    :intervals="data?.intervals ?? []"
    :request-series="data?.requests ?? []"
    :status-series="data?.statusCodes ?? []"
    :countries="data?.countries ?? []"
    :hosts="data?.hosts ?? []"
    :changes="data?.changes"
    :range="data?.range"
    :loading="pending && !data"
    :refetching="pending && !!data"
    :error="error ? 'Check your connection and retry.' : ''"
    @retry="refresh"
  />
</template>
```

The page never imports `sample.ts`, so you may delete it once your data is in place.

## Do

- Keep the KPI row to the four numbers the reader checks first; put the rest in cards.
- Use one card header layout for every card, so the controls are in the same place.
- Let one period drive every region.
- Keep the period when the product tab changes, so the reader compares products over the same window.
- Give each product the same grammar: four tiles, then cards of two per row.
- Distinguish "nothing recorded" from "nothing matches the filter" in the empty copy.

## Don't

- Don't give a card its own period selector.
- Don't offer Line or Bar on a ranked breakdown; bars are the only form there.
- Don't put more than one filter on the page header; a table filter belongs to its table.
- Don't use status colors for categorical series such as countries or hosts.
- Don't sum a rate or a percentile in a legend total; Metrics turns totals off for those cards.
- Don't nest product tabs inside a card; the product is a page-level choice.
- Don't put a product's sub-dashboard switch inside a card; it sits under the product tabs and changes the whole page.

## Copy

In full on the API page: [dashboard-analytics/api.md](dashboard-analytics/api.md#copy).

## Accessibility

- Every icon-only control has an `aria-label` that names its card, plus a `Tooltip`.
- The expanded `Dialog` traps focus, closes on Escape and returns focus to the Expand button; its title and description name the card.
- The `ToggleGroup` is labelled with the card it controls.
- Each table `PropertyFilter` has an `aria-label` equal to its placeholder, since there is no visible label.
- Figures use `tabular-nums`; deltas carry a sign and a word, not color alone.
- The product strip is a tab list (`PageTabs`); the region under it is named after the product and the period (`Functions metrics, Last 24 hours`).
- Charts expose their table twin and keyboard model through `Chart`; do not replace them with a bare SVG.

## States

- Default: the populated dashboard for the period (`kpis`, `intervals`, `requestSeries`, `statusSeries`, `countries`, `hosts`, `changes`).
- Loading: `loading`; every tile, chart and the table hold their place with a `Skeleton`; the grid does not reflow.
- Refetching: `refetching`; the period reloads (a new period, a Refresh) over figures already shown: the tiles, charts and table keep their data and every chart holds its previous render at reduced opacity until the new figures arrive. Use `loading` only for the first response.
- Empty: `kpis` is `{}` and the series and rows are `[]`; no traffic in the period, tiles show a dash with no delta or trend, and each card keeps its box with an `EmptyState`.
- Metrics: real-time metrics per product, a `PageTabs` strip of products and a `Period` `Select` with Custom range in the header, a filter bar with View in Events; each product shows four tiles and four area, line or stacked bar cards, and products with sub-dashboards switch them with a `ToggleGroup`, adding breakdown table cards.
- Expanded: `defaultExpanded="requests"`; the Requests over time card open in the large `Dialog`, with the Line or Bar choice and a 420px plot.
- MetricsOverview: six cross-product tiles and six highlight cards, each with a footer link to its product dashboard.
- Usage: the Data usage page, consumption per meter and per project against the previous period.
- Error: `error` is set; one danger `Alert` under the heading names what did not load, carries the message and offers Try again; tiles show a dash over a quiet band and every region keeps its header over a quiet gray band
- HostsNoMatch: `defaultSearch="kubernetes"`, a Top hosts free-text token that matches no host or service; the other cards keep their figures and the table's `ListState` says No matching rows.

## Related

- `dashboard/dashboard-breakdown`: when the total is money split by category.
- `dashboard/dashboard-health-score`: real-user web vitals and banded scores.
- `account/account-change-plan-drawer`: where usage limits are changed.
- `dashboard/dashboard-configurable`: when the reader arranges the cards.
- `dashboard/dashboard-service-monitoring`: latency percentiles and an alert rail.
- `ChartCard` / `StatTile`: the card and tile every dashboard shares.
- `view/view-events-explorer`: the events behind these numbers, row by row.
- `edit/edit-resource` (DataStream): where the streams counted under Data stream are set up.

## Variants

`Default` (primary) · `Loading` · `Refetching` · `Empty` · `HostsNoMatch` · `Error` · `Metrics` · `Expanded` · `MetricsOverview` · `Usage`. What each one shows: [dashboard-analytics/api.md](dashboard-analytics/api.md#variants).

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add dashboard/dashboard-analytics`, or read every file on [dashboard-analytics/code.md](dashboard-analytics/code.md).
