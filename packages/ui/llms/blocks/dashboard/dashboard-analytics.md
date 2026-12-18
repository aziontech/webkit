# DashboardAnalytics (`dashboard/dashboard-analytics`)

> The analytics dashboard pattern: KPI tiles, charts and a table that all read the same period, so one change of range moves every region together: the Period Select in the PageHeader actions sets the comparison of every delta and the period in each exported CSV name. A StatTileGroup of four StatTiles (requests, data transferred, success rate and status 5xx, each with a sparkline and its change against the previous period) sits over a 12-column grid of ChartCards. Requests over time spans the grid as an area Chart, status codes as a multi-series line and requests by country as labeled horizontal bars share a row, and a paginated DataTable of top hosts with its own PropertyFilter closes it. Every card carries the same header: title with a Hint, the aggregation as muted text and the variation Tag, a Line or Bar ToggleGroup for time series, an Expand IconButton that opens the card in a large Dialog, and a DropdownMenu whose Copy query copies the card's GraphQL query and Download CSV downloads its rows, each confirmed by a toast. Built from `PageHeader`, `StatTileGroup`, `StatTile`, `ChartCard`, `Chart`, `DataTable`, `Tag`, `Hint`, `ToggleGroup`, `IconButton`, `Tooltip`, `DropdownMenu`, `Dialog`, `toast`, `PropertyFilter`, `EmptyState` and `ListState`. The Usage variant applies the same grammar to consumption: six usage tiles, this period against the previous one, a ranking of projects and a table of usage per project. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main.

- Surface: app
- Source: `blocks/dashboard/dashboard-analytics/dashboard-analytics.vue` in `@aziontech/ui`
- MCP: `get_block("dashboard/dashboard-analytics")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Chart](../../components/chart.md), [ChartCard](../../components/chart-card.md), [DataTable](../../components/data-table.md), `DataTablePagination`, [DateRangePicker](../../components/date-range-picker.md), `DialogContent`, `DialogDescription`, [Dialog](../../components/dialog.md), `DialogTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Hint](../../components/hint.md), [IconButton](../../components/icon-button.md), [Link](../../components/link.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), [PageTabs](../../components/page-tabs.md), `PanelBody`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [Select](../../components/select.md), [Spinner](../../components/spinner.md), [StatTile](../../components/stat-tile.md), [StatTileGroup](../../components/stat-tile-group.md), [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Toast](../../components/toast.md), [ToggleGroup](../../components/toggle-group.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-collection`, `use-locale`, `utils/clipboard`, `utils/csv`, `utils/format-bytes`
- Skills: `azion-ui-data-viz`, `azion-ui-tables`, `azion-ui-states`

## Asked as

metrics; metric panel; kpi tiles; sparkline; real-time metrics; analytics dashboard; painel de métricas; indicadores; analytics; traffic analytics; requests over time; period comparison; painel analítico; análise de tráfego; real-time metrics per product; product metrics; metrics by product; period filter; métricas por produto; métricas en tiempo real; expand chart; chart dialog; export csv; copy query; metrics overview; metrics landing; sub-dashboards; status class filter; visão geral de métricas; data dashboard; metrics dashboard; kpi dashboard; stat tiles; data transferred; usage dashboard; usage per project; consumption; breakdown charts; métricas; painel de dados; painel de uso; traffic and usage dashboard

The page a developer or operator opens to see how much traffic their services handled and how well
they handled it: requests, data transferred, success rate and server errors for the period, then the
charts and the table that explain those totals. Every tile, chart and the table read the same period,
so one change of range moves every region together. It is the reference grammar for the other
dashboards: KPI row first, a 12-column grid of `ChartCard`s below, one shared card header.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`.

## When to use

- Use dashboard-analytics for KPI tiles, charts and a table over one shared period: Traffic (requests, status codes) by default, Usage for consumption per product or project.
- The reader monitors volume and quality of traffic (requests, bytes, status codes) over a period.
- Several metrics share one time window and one set of dimensions (host, country, status code).
- The reader needs to move from a total to the breakdown and then to the rows behind it.

## When not to use

- Latency percentiles and live service health with an alert rail: use
  `dashboard/dashboard-service-monitoring`.
- Blocked and allowed requests and the rules behind them: use `dashboard/dashboard-security`.
- The reader arranges the cards themselves: use `dashboard/dashboard-configurable`.
- Money split by category over time: use `dashboard/dashboard-breakdown`.
- Real-user web vitals or one banded score: use `dashboard/dashboard-health-score`.

## Building blocks

### A. Page heading and period — `PageHeader`, `Select` (required)

The header period `Select` keeps the default bordered `outline` variant: the period is a control the reader changes, so it reads as one. When the Refresh `IconButton` shares its row (the Metrics overview), the `Select` is `variant="ghost"`, so a header row never mixes the field outline with the toolbar outline.

Title `Analytics` and one sentence on what the page shows, over the rest of the page in the standard
`layout-column`. The header actions hold one medium `Select` named `Period` by its `aria-label`
(`Last hour`, `Last 24 hours`, `Last 7 days`, `Last 30 days`); it sets the comparison label of every
delta (`vs previous 7 days`) and the period in the exported CSV file name
(`requests-last-7-days.csv`). No card has a period control of its own.

### B. KPI row — `StatTileGroup`, `StatTile` (required)

Four tiles: `Requests`, `Data transferred`, `Success rate`, `Status 5xx`, the cells of one
`StatTileGroup` (`aria-label="Key figures"`): it draws the card and the dividers, stacks the cells in a
narrow box and keeps every cell of a row the same height, whether or not a tile has a change figure or a
sparkline. Each shows the period total, a sparkline (a `null` point is a gap) and the change against the
previous period. `Status 5xx` passes `inverse`, because a rise is a regression.

### C. Metric definitions — `Hint` (required)

Each tile and card title carries a `Hint` with a one-sentence definition
(`Share of requests that ended in a 2xx or 3xx status.`).

### D. Cards — `ChartCard` (required)

Every chart and the table sit in a `ChartCard` on the 12-column grid. `Requests over time` spans the
grid; `Status codes` and `Requests by country` share a row; `Top hosts` closes it. Every card carries
the same header: title with `Hint`, tags, form toggle where it applies, Expand, and the more-options
menu.

### E. Aggregation and variation — `Tag` (required)

`Sum` names the aggregation as muted text with no frame and no icon, so it never reads as a button;
a tag states the change for the period (`+10.03%`). Tags state facts; they are not buttons. On a
phone the header actions stay on the title row, at its end, and the title truncates. A tile and the card that charts the same metric come from one series:
the Requests tile is the sum of the Requests over time points, its delta is the card's change tag,
and the Status codes classes add up to the same requests, so no number on the page contradicts
another.

### F. Line or Bar — `ToggleGroup` (optional)

Switches a time series between Line and Bar. Only on time series, never on a ranked bar chart. Its
`aria-label` names the card (`Chart form for Requests over time`).
`Status codes` adds a third option, `Errors`: stacked bars of the 4xx and 5xx classes only (2xx and 3xx
are hidden in the legend), so the value axis rescales to the error classes a reader opens the card for
instead of drawing them as slivers on the 2xx scale. The Status codes cards of the Metrics and Metrics overview pages offer
the same option.

### G. Control labels — `Tooltip` (required)

Names each icon-only control on hover and focus (`Expand`, `More options`).

### H. Expand — `IconButton`, `Dialog`, `DialogContent`, `PanelHeader`, `DialogTitle`, `DialogDescription`, `PanelBody` (optional)

Opens the card at full size. Icon-only, with an `aria-label` that names the card
(`Expand Requests over time`). It opens one large `Dialog` for the page: the card title as the
`DialogTitle`, its Hint sentence as the `DialogDescription`, the same Line or Bar `ToggleGroup`
(time series only, sharing the card's choice), and the chart at a 420px plot, or the table with ten
rows per page. Closing it returns focus to the Expand button that opened it. While the page loads or
after it failed there is nothing to enlarge, so Expand is disabled.

### I. More options — `DropdownMenu`, `toast` (optional)

`Copy query` and `Download CSV`. Secondary actions go here so the header stays one line. Copy query
writes the Real-Time Metrics GraphQL query behind the card (dataset `workloadMetrics`, the period
as `tsRange`, `aggregate: { sum: requests }`, the `groupBy` dimensions, the order and the fields) to
the clipboard and confirms with a success toast (`Query copied.`), or an
error toast when the clipboard is not available. Download CSV serializes the card's rows with
`toCsv` and saves them with `downloadCsv` from `@aziontech/ui/utils/csv` as
`<card>-last-24-hours.csv`, then confirms with `CSV exported.` and the file name. Download CSV is
disabled when the card has no rows (Empty, Loading, Error); Copy query always works. The app
mounts the toast region; this page body never renders a `Toaster`.

### J. Charts — `Chart` (required)

`Requests over time` as an area, `Status codes` as stacked bars by default (2xx, 3xx, 4xx, 5xx), so the error classes read as their
part of each interval instead of flat lines on the 2xx scale (Line stays one toggle away), and
`Requests by country` as labeled horizontal bars. The series take the categorical role in declaration
order; reserve the status role for a series whose color means a state.

### K. Table filter — `PropertyFilter` (optional)

Filters `Top hosts` (`Filter hosts or services`) with free-text tokens over the table columns, the
same model as the Applications list. It filters this table only, so it sits inside the card, alone
in its row and growing to its width, not in the page header.

### L. Top hosts — `DataTable` (required)

A filterable, paginated table of hosts with tabular figures, right-aligned numbers.

### M. Empty regions — `EmptyState`, `ListState` (required)

Each card keeps its box with its own empty state: `No traffic yet` /
`Metrics appear here once a service serves requests.` for charts, and `No matching rows` /
`Change or clear the filters.` when the table filter matches nothing.

### N. Product and period — `PageHeader` (optional)

In the Metrics variant one page holds the dashboards of several products. A `PageTabs` strip of `Tabs.Trigger`s under the `PageHeader` switches the product (`Applications`, `Functions`, `Firewall`, `DNS`, `Data stream`); each product brings its own four tiles and four cards, and the header description changes with it. One `Select` in the header actions (`Last hour`, `Last 24 hours`, `Last 7 days`, `Last 30 days`), named `Period` by its `aria-label`, drives every tile, card and the comparison label of the deltas (`vs previous 7 days`). The interval of the points follows the period: 5 minutes for an hour, 2 hours for a day, a day for a week, 3 days for a month. The period stays when the product changes.

### O. Sub-dashboards and breakdowns — `ToggleGroup`, `PropertyFilter`, `DataTable`, `EmptyState` (optional)

In the Metrics variant a product with more than one dashboard shows a medium `ToggleGroup` under the
product tabs, named `<Product> dashboards`. Applications offers `Overview`, `Status codes` and
`Request breakdown`; Firewall offers `Overview` and `Denied sources`. A dashboard picks which cards
it shows and adds breakdown cards: a full-width `ChartCard` with a `PropertyFilter` and a paginated
`DataTable` (five rows, sorted columns). The status breakdown's filter adds a `Status class`
property (`2xx`, `3xx`, `4xx`, `5xx`) beside free text; a `ToggleGroup` never filters a table. Changing the product returns to its
Overview; the period stays.

In the Metrics variant a filter bar sits on the same row: a `PropertyFilter` (tokens, no free text) of the fields the page passes in `filterProperties` (the sample offers Domain, Status class and Country), bound to `v-model:filters` (the PropertyFilter `v-model:query`), and a `View in Events` outline `Button` at the end that emits `view-events` with the product, dashboard, period, custom range and filter tokens on screen, so the page opens the Events explorer on the same slice. The Period `Select` ends with `Custom range` (`customRange`, on by default): choosing it shows an absolute-only `DateRangePicker` beside the Select, bound to `v-model:range`. Every card and tile keeps its `Hint`: the panel `hint` and the tile `description` the page passes; an empty one hides it.

### P. Overview landing — `StatTile`, `ChartCard`, `IconButton`, `Tooltip` (optional)

The MetricsOverview variant is the page before the product dashboards. Six `StatTile`s across
products, then six highlight cards in two columns. Each card keeps the full header (Sum, Line or
Bar, Expand, the more-options menu) and ends in a `ChartCard.Footer` holding one medium `Link`
without icon, `Open <Product> dashboard`, to the product dashboard and view the card came from.
The header actions hold the `Period` `Select` and an outlined Refresh `IconButton` in a `Tooltip`;
Refresh emits `refresh` and fakes no reload: the page fetches again and passes `refetching`, which
holds the charts at reduced opacity until the new figures arrive.

### Q. Usage — `StatTile`, `ChartCard`, `Chart`, `DataTable`, `Hint`, `PropertyFilter`, `EmptyState` (optional)

Variant Usage only: what the account's projects consumed in the period, against the previous period.
Title `Data usage`. Six tiles: `Requests`, `Data transferred`, `Jobs run`, `Images processed`,
`Requests inspected`, `Logs exported`, each with its period total, a sparkline and the change
`vs previous 24 hours`. Consumption is neither good nor bad by itself, so these tiles do not pass
`inverse`; pass it only on a metric where a rise is bad. Three cards follow:
`Data transferred, this period vs previous` draws `This period` and `Previous period` as two series of
the same metric (the current period declared first, so it takes the first series color), with the Line
or Bar `ToggleGroup`; `Data transferred by project` is a labeled horizontal bar chart, largest first;
`Usage by project` is a filterable (`Filter projects`), paginated `DataTable` of requests and data
transferred per project. The empty copy is `No usage yet` /
`Usage appears here once a project serves requests.`

### R. Failure — `Alert` (required)

When `error` is set, one danger `Alert` under the page heading says `Couldn't load <page>.` followed by the message, with Retry, which emits `retry`. Every region keeps its header and shows a quiet gray band in place of its content, with no words: the one page alert carries the message (OD-1129-10), and each tile shows a dash over a neutral `Couldn't load` band, so one failed request reads as one problem instead of a wall of red banners. Expand and Download CSV disable.

## Data

The block takes its figures through props and emits its actions; it fetches nothing. `AnalyticsDashboardProps` and the record types (`AnalyticsDashboardKpis`, `AnalyticsDashboardCountry`, `AnalyticsDashboardHost`, `AnalyticsDashboardChanges`, `AnalyticsDashboardRange`) are exported from `dashboard-analytics.vue`, and `sample.ts` holds the sample figures the block renders when a data prop is left out (and never while `loading` or `error` is set). The tile formats stay in the SFC; every string (tile labels and hints, card titles, period options, column headers, menus, toasts, empty states) is in `analytics-copy.ts`.

| Prop              | Type                             | What it does                                                                                                                                           |
| ----------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `v-model:period`  | `string`                         | The selected period (`1h`, `24h`, `7d`, `30d`); defaults to `24h`. Refetch when it changes.                                                            |
| `kpis`            | `AnalyticsDashboardKpis`         | The value, delta and sparkline (`(number \| null)[]`, `null` is a gap) of each tile, keyed by tile id; a tile left out reads as a dash. `{}` is empty. |
| `intervals`       | `ChartLabel[]`                   | One label per interval of the two time series (a string, a number or a `Date`).                                                                        |
| `requestSeries`   | `ChartSeries[]`                  | The Requests over time series.                                                                                                                         |
| `statusSeries`    | `ChartSeries[]`                  | The Status codes series, one per status class.                                                                                                         |
| `countries`       | `AnalyticsDashboardCountry[]`    | The Requests by country bars, top countries first.                                                                                                     |
| `hosts`           | `AnalyticsDashboardHost[]`       | The Top hosts rows; searched, sorted and paged in the browser.                                                                                         |
| `changes`         | `AnalyticsDashboardChanges`      | The change tags of the two time-series cards, in percent; `null` hides a tag.                                                                          |
| `range`           | `AnalyticsDashboardRange`        | The period's window as ISO timestamps, written into the query each card menu copies.                                                                   |
| `defaultExpanded` | `AnalyticsDashboardCardId \| ''` | The card whose expanded dialog is open on first render.                                                                                                |
| `loading`         | `boolean`                        | The period is loading: every tile, chart and the table hold a `Skeleton`, Expand and Download CSV disable.                                             |
| `error`           | `string`                         | Why the period could not load; one danger `Alert` under the heading shows it with Retry, and the regions show a quiet gray band                        |
| `refetching`      | `boolean`                        | The period is reloading over figures already shown: the data stays and every chart holds its previous render at reduced opacity.                       |
| `defaultSearch`   | `string`                         | The free-text filter token Top hosts opens with.                                                                                                       |

| Event           | Payload   | When                             |
| --------------- | --------- | -------------------------------- |
| `update:period` | `(value)` | The Period `Select` changed.     |
| `retry`         | `(event)` | Retry in the page's error alert. |

**Metrics (`parts/metrics-page.vue`).** The Metrics page takes its data the same way; `MetricsPageData`, `MetricsEventsFilters` and `useMetricsFigures` are exported from `metrics-figures.ts`, and the `Product` and `Period` shapes from `metrics-data.ts`. Left out, `products`, `periods` and `filterProperties` fall back to the sample and `data` to seeded sample figures (never while `loading` or `error` is set).

| Prop / model       | Type                     | What it does                                                                                                                                                                                                                                                          |
| ------------------ | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `products`         | `Product[]`              | The product tabs, each with its tiles (`description` is the tile Hint), panels (`hint` is the card Hint) and dashboards.                                                                                                                                              |
| `periods`          | `Period[]`               | The Period `Select` entries, each with its interval labels and comparison label.                                                                                                                                                                                      |
| `data`             | `MetricsPageData`        | What the page loaded for the product, dashboard and period on screen: `labels`, `tiles` (value, delta, trend per tile id), `panels` (`ChartSeries[]` per panel id), `breakdowns` (rows per breakdown id). A tile or panel left out reads as a dash or an empty chart. |
| `filterProperties` | `FilteringProperty[]`    | The fields of the filter bar; `[]` hides it.                                                                                                                                                                                                                          |
| `customRange`      | `boolean`                | Adds `Custom range` to the Period `Select`.                                                                                                                                                                                                                           |
| `loading`, `error` | `boolean`, `string`      | Skeletons while the first figures load (a reload over `data` dims the charts instead); one danger `Alert` with Retry under the header.                                                                                                                                |
| `v-model:product`  | `string`                 | The product tab; `applications` by default.                                                                                                                                                                                                                           |
| `v-model:view`     | `string`                 | The product dashboard; back to `overview` when the product changes.                                                                                                                                                                                                   |
| `v-model:period`   | `string`                 | The period key, `custom` for a custom range.                                                                                                                                                                                                                          |
| `v-model:range`    | `DateRangeValue \| null` | The custom range, absolute.                                                                                                                                                                                                                                           |
| `v-model:filters`  | `PropertyFilterQuery`    | The filter bar tokens.                                                                                                                                                                                                                                                |

| Event         | Payload            | When                                                                      |
| ------------- | ------------------ | ------------------------------------------------------------------------- |
| `view-events` | `(event, filters)` | View in Events; `filters` is a `MetricsEventsFilters` of the slice shown. |
| `retry`       | `(event)`          | Retry in the page's error alert.                                          |

The queries the card menus copy run as-is against the Azion Real-Time Metrics API
(`POST /v4/metrics/graphql`). What the API expects, so a live page asks for the right shapes:

| Card                | Query                                                                                                                               | Maps to                                                          |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Requests over time  | `workloadMetrics(aggregate: { sum: requests }, groupBy: [ts], orderBy: [ts_ASC]) { ts sum }`                                        | `requestSeries`                                                  |
| Status codes        | `workloadMetrics(aggregate: { sum: requests }, groupBy: [ts, status], orderBy: [ts_ASC]) { ts status sum }`                         | `statusSeries`                                                   |
| Requests by country | `workloadMetrics(aggregate: { sum: requests }, groupBy: [geolocCountryName], orderBy: [sum_DESC]) { geolocCountryName sum }`        | `countries.country`                                              |
| Top hosts           | `workloadMetrics(aggregate: { sum: requests }, groupBy: [host, configurationId], orderBy: [sum_DESC]) { host configurationId sum }` | `hosts`: `host`, `service` (the configuration's name, or its id) |

- Every query takes `limit` and `filter: { tsRange: { begin, end } }`; an aggregate needs `groupBy`, and a ranked list orders by the aggregate (`sum_DESC`), never by the measured field (`requests_DESC` is rejected).
- Timestamps are ISO 8601 in UTC **without** the trailing `Z` (`2026-11-13T11:00:00`); the block strips a `Z` and milliseconds from `range` before it writes the query.
- `resample: { function: sum, points: 96 }` returns a fixed number of points for a time series, so a long period does not come back as thousands of rows.
- One query returns at most 10,000 rows (`limit: 10000`).
- Data transferred is `aggregate: { sum: bytesSent }`; the Functions product reads `functionsMetrics` (`sum: invocations`) and Edge DNS reads `idnsQueriesMetrics`.

Copy query and Download CSV run in the browser on the figures the block holds. To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import { ref } from 'vue'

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

Then delete `sample.ts` and its import.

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
- Error: `error` is set; one danger `Alert` under the heading names what did not load, carries the message and offers Retry; tiles show a dash over a quiet band and every region keeps its header over a quiet gray band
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

- `Default` — primary (the files below)
- `Loading` — While the first response loads, every tile, chart and the table hold their place with a Skeleton, so the grid does not reflow when data arrives.
- `Refetching` — The period reloads over figures already shown (a new period, a Refresh): the tiles, charts and table keep their data and every chart holds its previous render at reduced opacity, so nothing jumps to a Skeleton.
- `Empty` — No traffic in the period. The tiles show a dash with no delta or trend, and each card keeps its box with an EmptyState that says nothing was recorded.
- `HostsNoMatch` — A Top hosts free-text filter token that matches no host or service: every other card keeps its figures, and the table keeps its header and PropertyFilter over a ListState, No matching rows.
- `Error` — The request for the period failed: one danger `Alert` under the page heading names what did not load and offers Retry; the tiles read as dashes over a quiet band and every card keeps its header over a quiet gray band with no words.
- `Metrics` — Real-time metrics per product: a PageTabs strip switches between Applications, Functions, Firewall, DNS and Data stream, and a Period Select in the page header (Last hour, Last 24 hours, Last 7 days, Last 30 days, Custom range with a DateRangePicker) drives every region. A filter bar (a PropertyFilter of the fields the page passes) and a View in Events button that emits the slice on screen sit under the tabs; the products, periods and figures come in as props, the sample only when left out. Each product shows its own four StatTiles with sparkline and change against the previous period, over four ChartCards of area, line or stacked bar Charts that share one crosshair. Products with more than one dashboard add a ToggleGroup under the tabs: Applications switches between Overview, Status codes (the status card over a status and upstream status table whose PropertyFilter takes free text and a 2xx, 3xx, 4xx, 5xx Status class property) and Request breakdown (an IP address table with a PropertyFilter); Firewall adds Denied sources. Every card menu copies its GraphQL query and exports its rows as CSV.
- `Expanded` — The Requests over time card opened from its Expand button: a large Dialog with the card title and its description, the Line or Bar ToggleGroup shared with the card, and the chart at a 420px plot (the table card opens with ten rows per page). Closing it returns focus to Expand. Every card's menu works: Copy query copies the card's GraphQL query and Download CSV downloads its rows, each confirmed by a toast.
- `MetricsOverview` — The real-time metrics landing page across products: a Period Select and a Refresh button in the page header, six StatTiles (requests, data transferred, cache offload, status 5xx, requests denied, function invocations) with sparkline and change, and six highlight ChartCards from Applications, Firewall and Functions. Each card keeps the full header (Sum Tag, Line or Bar ToggleGroup, Expand into a large Dialog, Copy query and Download CSV) and ends in a footer Link to its product dashboard (Open Applications dashboard).
- `Usage` — Consumption instead of traffic quality: the Data usage page, whose Period Select drives six StatTiles (requests, data transferred, jobs run, images processed, requests inspected, logs exported) with a sparkline and the change against the previous period, then data transferred this period over the previous one as two series, a labeled horizontal bar Chart ranking projects by data transferred, and a filterable, paginated DataTable of requests and data transferred per project.

Each variant is the same screen in another state: `get_block("dashboard/dashboard-analytics", { variant })`, or the file under `blocks/dashboard/dashboard-analytics/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, or copy the block with `npx @aziontech/ui add dashboard/dashboard-analytics`.

- `blocks/dashboard/dashboard-analytics/dashboard-analytics.vue` (`Default`)
- `blocks/dashboard/dashboard-analytics/sample.ts`
- `blocks/dashboard/dashboard-analytics/analytics-cards.ts`
- `blocks/dashboard/dashboard-analytics/analytics-report.ts`
- `blocks/dashboard/dashboard-analytics/analytics-copy.ts`
- `blocks/dashboard/dashboard-analytics/parts/expanded-dialog.vue`
- `blocks/dashboard/dashboard-analytics/parts/expanded-table.vue`
- `blocks/dashboard/dashboard-analytics/parts/metric-card.vue`
- `blocks/dashboard/dashboard-analytics/parts/period-header.vue`
- `blocks/dashboard/dashboard-analytics/parts/search-table.vue`
- `blocks/dashboard/dashboard-analytics/parts/series-chart.vue`
