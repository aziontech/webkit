# DashboardAnalytics API (`dashboard/dashboard-analytics`)

> The sections of [DashboardAnalytics](../dashboard-analytics.md) this page holds in full: Asked as, Building blocks, Data, Copy, Variants.

On this page: [Asked as](#asked-as) · [Building blocks](#building-blocks) · [Data](#data) · [Copy](#copy) · [Variants](#variants)

## Asked as

metrics; metric panel; kpi tiles; sparkline; real-time metrics; analytics dashboard; painel de métricas; indicadores; analytics; traffic analytics; requests over time; period comparison; painel analítico; análise de tráfego; real-time metrics per product; product metrics; metrics by product; period filter; métricas por produto; métricas en tiempo real; expand chart; chart dialog; export csv; copy query; metrics overview; metrics landing; sub-dashboards; status class filter; visão geral de métricas; data dashboard; metrics dashboard; kpi dashboard; stat tiles; data transferred; usage dashboard; usage per project; consumption; breakdown charts; métricas; painel de dados; painel de uso; traffic and usage dashboard

## Building blocks

### A. Page heading and period — `PageHeader`, `Select` (required)

The header period `Select` keeps the default bordered `outline` variant: the period is a control the reader changes, so it reads as one. When the Refresh `IconButton` shares its row (the Metrics overview), the `Select` is `variant="ghost"`, so a header row never mixes the field outline with the toolbar outline.

Title `Analytics` and one sentence on what the page shows, over the rest of the page in the standard `layout-column`. The header actions hold one medium `Select` named `Period` by its `aria-label` (`Last hour`, `Last 24 hours`, `Last 7 days`, `Last 30 days`); it sets the comparison label of every delta (`vs previous 7 days`) and the period in the exported CSV file name (`requests-last-7-days.csv`). No card has a period control of its own.

### B. KPI row — `StatTileGroup`, `StatTile` (required)

Four tiles: `Requests`, `Data transferred`, `Success rate`, `Status 5xx`, the cells of one `StatTileGroup` (`aria-label="Key figures"`): it draws the card and the dividers, stacks the cells in a narrow box and keeps every cell of a row the same height, whether or not a tile has a change figure or a sparkline. Each shows the period total, a sparkline (a `null` point is a gap) and the change against the previous period. `Status 5xx` passes `inverse`, because a rise is a regression.

### C. Metric definitions — `Hint` (required)

Each tile and card title carries a `Hint` with a one-sentence definition (`Share of requests that ended in a 2xx or 3xx status.`).

### D. Cards — `ChartCard` (required)

Every chart and the table sit in a `ChartCard` on the 12-column grid. `Requests over time` spans the grid; `Status codes` and `Requests by country` share a row; `Top hosts` closes it. Every card carries the same header: title with `Hint`, tags, form toggle where it applies, Expand, and the more-options menu.

### E. Aggregation and variation — `Tag` (required)

`Sum` names the aggregation as muted text with no frame and no icon, so it never reads as a button; a tag states the change for the period (`+10.03%`). Tags state facts; they are not buttons. On a phone the header actions stay on the title row, at its end, and the title truncates. A tile and the card that charts the same metric come from one series: the Requests tile is the sum of the Requests over time points, its delta is the card's change tag, and the Status codes classes add up to the same requests, so no number on the page contradicts another.

### F. Line or Bar — `ToggleGroup` (optional)

Switches a time series between Line and Bar. Only on time series, never on a ranked bar chart. Its `aria-label` names the card (`Chart form for Requests over time`). `Status codes` adds a third option, `Errors`: stacked bars of the 4xx and 5xx classes only (2xx and 3xx are hidden in the legend), so the value axis rescales to the error classes a reader opens the card for instead of drawing them as slivers on the 2xx scale. The Status codes cards of the Metrics and Metrics overview pages offer the same option. A card with no Expand hides the toggle while the dashboard is under 40rem wide; its forms are then a `Chart form` radio group in the More options menu.

### G. Control labels — `Tooltip` (required)

Names each icon-only control on hover and focus (`Expand`, `More options`).

### H. Expand — `IconButton`, `Dialog`, `DialogContent`, `PanelHeader`, `DialogTitle`, `DialogDescription`, `PanelBody` (optional)

Opens the card at full size. Icon-only, with an `aria-label` that names the card (`Expand Requests over time`). It opens one large `Dialog` for the page: the card title as the `DialogTitle`, its Hint sentence as the `DialogDescription`, the same Line or Bar `ToggleGroup` (time series only, sharing the card's choice), and the chart at a 420px plot, or the table with ten rows per page. Closing it returns focus to the Expand button that opened it. While the page loads or after it failed there is nothing to enlarge, so Expand is disabled; a card opened through `defaultExpanded` holds a skeleton while the page loads and stays closed while `error` is set.

### I. More options — `DropdownMenu`, `toast` (optional)

`Copy query` and `Download CSV`. Secondary actions go here so the header stays one line. Copy query writes the Real-Time Metrics GraphQL query behind the card (dataset `workloadMetrics`, the period as `tsRange`, `aggregate: { sum: requests }`, the `groupBy` dimensions, the order and the fields) to the clipboard and confirms with a success toast (`Query copied.`), or an error toast when the clipboard is not available. Download CSV serializes the card's rows with `toCsv` and saves them with `downloadCsv` from `@aziontech/ui/utils/csv` as `<card>-last-24-hours.csv`, then confirms with `CSV exported.` and the file name. Download CSV is disabled when the card has no rows (Empty, Loading, Error); Copy query always works, except on a panel marked `queryable: false`, a figure the API has no field for (Errors and Duration of Functions): there it is disabled and says why. A panel names the field its query sums in `measure` and its dimensions in `groupBy` when they differ from the product's measure over `ts`; with Custom range the query, the file name and the deltas follow the chosen range (`vs previous period`). The app mounts the toast region; this page body never renders a `Toaster`.

### J. Charts — `Chart` (required)

`Requests over time` as an area, `Status codes` as stacked bars by default (2xx, 3xx, 4xx, 5xx), so the error classes read as their part of each interval instead of flat lines on the 2xx scale (Line stays one toggle away), and `Requests by country` as labeled horizontal bars. The series take the categorical role in declaration order; reserve the status role for a series whose color means a state.

### K. Table filter — `PropertyFilter` (optional)

Filters `Top hosts` (`Filter hosts or services`) with free-text tokens over the table columns, the same model as the Applications list. It filters this table only, so it sits inside the card, alone in its row and growing to its width, not in the page header.

### L. Top hosts — `DataTable` (required)

A filterable, paginated table of hosts with tabular figures, right-aligned numbers.

### M. Empty regions — `EmptyState`, `ListState` (required)

Each card keeps its box with its own empty state: `No traffic yet` / `Metrics appear here once a service serves requests.` for charts, and `No matching rows` / `Change or clear the filters.` when the table filter matches nothing.

### N. Product and period — `PageHeader` (optional)

In the Metrics variant one page holds the dashboards of several products. A `PageTabs` strip of `Tabs.Trigger`s under the `PageHeader` switches the product (`Applications`, `Functions`, `Firewall`, `DNS`, `Data stream`); each product brings its own four tiles and four cards, and the header description changes with it. One `Select` in the header actions (`Last hour`, `Last 24 hours`, `Last 7 days`, `Last 30 days`), named `Period` by its `aria-label`, drives every tile, card and the comparison label of the deltas (`vs previous 7 days`). The interval of the points follows the period: 5 minutes for an hour, 2 hours for a day, a day for a week, 3 days for a month. The period stays when the product changes.

### O. Sub-dashboards and breakdowns — `ToggleGroup`, `PropertyFilter`, `DataTable`, `EmptyState` (optional)

In the Metrics variant a product with more than one dashboard shows a medium `ToggleGroup` under the product tabs, named `<Product> dashboards`. Applications offers `Overview`, `Status codes` and `Request breakdown`; Firewall offers `Overview` and `Denied sources`. A dashboard picks which cards it shows and adds breakdown cards: a full-width `ChartCard` with a `PropertyFilter` and a paginated `DataTable` (five rows, sorted columns). The status breakdown's filter adds a `Status class` property (`2xx`, `3xx`, `4xx`, `5xx`) beside free text; a `ToggleGroup` never filters a table. Changing the product returns to its Overview; the period stays.

In the Metrics variant a filter bar sits on the same row: a `PropertyFilter` (tokens, no free text) of the fields the page passes in `filterProperties` (for example Domain, Status class and Country), bound to `v-model:filters` (the PropertyFilter `v-model:query`), and a `View in Events` outline `Button` at the end that emits `view-events` with the product, dashboard, period, custom range and filter tokens on screen, so the page opens the Events explorer on the same slice. The Period `Select` ends with `Custom range` (`customRange`, on by default): choosing it shows an absolute-only `DateRangePicker` beside the Select, bound to `v-model:range`. Every card and tile keeps its `Hint`: the panel `hint` and the tile `description` the page passes; an empty one hides it.

### P. Overview landing — `StatTile`, `ChartCard`, `IconButton`, `Tooltip` (optional)

The MetricsOverview variant is the page before the product dashboards. Six `StatTile`s across products, then six highlight cards in two columns. Each card keeps the full header (Sum, Line or Bar, Expand, the more-options menu) and ends in a `ChartCard.Footer` holding one medium `Link` without icon, `Open <Product> dashboard`, to the product dashboard and view the card came from. The header actions hold the `Period` `Select` and an outlined Refresh `IconButton` in a `Tooltip`; Refresh emits `refresh` and fakes no reload: the page fetches again and passes `refetching`, which holds the charts at reduced opacity until the new figures arrive.

### Q. Usage — `StatTile`, `ChartCard`, `Chart`, `DataTable`, `Hint`, `PropertyFilter`, `EmptyState` (optional)

Variant Usage only: what the account's projects consumed in the period, against the previous period. Title `Data usage`. Six tiles: `Requests`, `Data transferred`, `Jobs run`, `Images processed`, `Requests inspected`, `Logs exported`, each with its period total, a sparkline and the change `vs previous 24 hours`. Consumption is neither good nor bad by itself, so these tiles do not pass `inverse`; pass it only on a metric where a rise is bad. Three cards follow: `Data transferred, this period vs previous` draws `This period` and `Previous period` as two series of the same metric (the current period declared first, so it takes the first series color), with the Line or Bar `ToggleGroup`; `Data transferred by project` is a labeled horizontal bar chart, largest first; `Usage by project` is a filterable (`Filter projects`), paginated `DataTable` of requests and data transferred per project. The empty copy is `No usage yet` / `Usage appears here once a project serves requests.`

### R. Failure — `Alert` (required)

When `error` is set, one danger `Alert` under the page heading says `Could not load <page>.` followed by the message, with Try again, which emits `retry`. Every region keeps its header and shows a quiet gray band in place of its content, with no words: the one page alert carries the message, and each tile shows a dash over a neutral `Could not load` band, so one failed request reads as one problem instead of a wall of red banners. Expand and Download CSV disable.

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

## Copy

- **Translate or reword through `labels`:** every string lives in `analytics-copy.ts`; pass `labels` with any key (`{ requestsOverTime: 'Requisições ao longo do tempo' }`) to replace it.
- **Title:** `Analytics`. **Description:** `Requests, data transferred and errors your services handled in the period.`
- **Card titles:** noun phrase, sentence case. `Requests over time`, `Status codes`, `Top hosts`.
- **Tile labels:** the metric name only. `Data transferred`, never `Data transferred (GB)`; the unit belongs to the value.
- **Hint:** one sentence ending with a period. `Requests that ended in a server error. A rise is a regression.`
- **Menu items:** verb first. `Copy query`, `Download CSV`.
- **Overview:** footer links read `Open <Product> dashboard`; breakdown filters name what they match (`Filter addresses, networks or countries`).
- **Toasts:** `Query copied.` / `Paste it into any GraphQL client that sends your token.`; `The query could not be copied.`; `CSV exported.` with the file name.
- **Metrics:** title `Real-time metrics`; tab labels are product names; the aggregation names the math in muted text (`Sum`, `Median`, `Percentile`).
- **Usage:** title `Data usage`, description `What your projects consumed in the period, against the previous period.`; card titles say what is compared (`Data transferred, this period vs previous`); series `This period`, `Previous period`.
- **Empty state:** `No traffic yet` / `Metrics appear here once a service serves requests.`
- **No-match state:** `No matching rows` / `Change or clear the filters.`

## Variants

- `Default` — primary (the files of the block page)
- `Loading` — Use while the first response loads: pass `loading`. Every tile, chart and the table hold a Skeleton.
- `Refetching` — Use when the period reloads over figures already shown: pass `refetching`. The data stays and the charts dim.
- `Empty` — Use when the period has no traffic: the tiles read as dashes and each card says nothing was recorded.
- `HostsNoMatch` — Use to check a Top hosts filter that matches nothing: the other cards keep their figures.
- `Error` — Use when the period could not load: pass the message in `error`, and answer `retry`.
- `Metrics` — Use for real-time metrics per product: product tabs, a custom range, a filter bar and View in Events.
- `Expanded` — Use to open a card at full size from a link: pass its id in `default-expanded`.
- `MetricsOverview` — Use as the landing page before the product metrics: tiles across products and a card linking to each one.
- `Usage` — Use for what the projects consumed: this period over the previous one, a ranking and a table per project.

Each variant is the same screen in another state: `get_block("dashboard/dashboard-analytics", { variant })`, or the file under `blocks/dashboard/dashboard-analytics/variants/`.
