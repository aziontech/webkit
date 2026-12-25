# DashboardAnalytics (`dashboard/dashboard-analytics`)

> The analytics dashboard pattern: KPI tiles, charts and a table that all read the same period, so one change of range moves every region together: the Period Select in the PageHeader actions sets the comparison of every delta and the period in each exported CSV name. A StatTileGroup of four StatTiles (requests, data transferred, success rate and status 5xx, each with a sparkline and its change against the previous period) sits over a 12-column grid of ChartCards. Requests over time spans the grid as an area Chart, status codes as a multi-series line and requests by country as labeled horizontal bars share a row, and a paginated DataTable of top hosts with its own PropertyFilter closes it. Every card carries the same header: title with a Hint, the aggregation as muted text and the variation Tag, a Line or Bar ToggleGroup for time series, an Expand IconButton that opens the card in a large Dialog, and a DropdownMenu whose Copy query copies the card's GraphQL query and Download CSV downloads its rows, each confirmed by a toast. Built from `PageHeader`, `StatTileGroup`, `StatTile`, `ChartCard`, `Chart`, `DataTable`, `Tag`, `Hint`, `ToggleGroup`, `IconButton`, `Tooltip`, `DropdownMenu`, `Dialog`, `toast`, `PropertyFilter`, `EmptyState` and `ListState`. The Usage variant applies the same grammar to consumption: six usage tiles, this period against the previous one, a ranking of projects and a table of usage per project. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main.

- Surface: app
- Source: `blocks/dashboard/dashboard-analytics/dashboard-analytics.vue` in `@aziontech/ui`
- MCP: `get_block("dashboard/dashboard-analytics")`
- Components: [Alert](../../components/alert.md), [Button](../../components/button.md), [Chart](../../components/chart.md), [ChartCard](../../components/chart-card.md), [DataTable](../../components/data-table.md), `DataTablePagination`, [DateRangePicker](../../components/date-range-picker.md), `DialogContent`, `DialogDescription`, [Dialog](../../components/dialog.md), `DialogTitle`, [DropdownMenu](../../components/dropdown-menu.md), [EmptyState](../../components/empty-state.md), [Hint](../../components/hint.md), [IconButton](../../components/icon-button.md), [Link](../../components/link.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), [PageTabs](../../components/page-tabs.md), `PanelBody`, `PanelHeader`, [PropertyFilter](../../components/property-filter.md), [Select](../../components/select.md), [Spinner](../../components/spinner.md), [StatTile](../../components/stat-tile.md), [StatTileGroup](../../components/stat-tile-group.md), [Tabs](../../components/tabs.md), [Tag](../../components/tag.md), [Toast](../../components/toast.md), [ToggleGroup](../../components/toggle-group.md), [Tooltip](../../components/tooltip.md), `use-announcer`, `use-collection`, `use-locale`, `use-time-range`, `utils/clipboard`, `utils/csv`, `utils/format-bytes`
- Skills: `azion-ui-data-viz`, `azion-ui-tables`, `azion-ui-states`

## Asked as

metrics; metric panel; kpi tiles; sparkline; real-time metrics; analytics dashboard; painel de métricas; indicadores; analytics; traffic analytics; requests over time; period comparison; painel analítico; análise de tráfego; real-time metrics per product; product metrics; metrics by product; period filter; métricas por produto; métricas en tiempo real; expand chart; chart dialog; export csv; copy query; metrics overview; metrics landing; sub-dashboards; status class filter; visão geral de métricas; data dashboard; metrics dashboard; kpi dashboard; stat tiles; data transferred; usage dashboard; usage per project; consumption; breakdown charts; métricas; painel de dados; painel de uso; traffic and usage dashboard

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

The block takes its figures through props and emits its actions; it fetches nothing. `AnalyticsDashboardProps` and the record types (`AnalyticsDashboardKpis`, `AnalyticsDashboardCountry`, `AnalyticsDashboardHost`, `AnalyticsDashboardChanges`, `AnalyticsDashboardRange`) are exported from `dashboard-analytics.vue`, and `sample.ts` holds the sample figures the block renders when a data prop is left out (and never while `loading` or `error` is set). The tile formats stay in the SFC; every string (tile labels and hints, card titles, period options, column headers, menus, toasts, empty states) is in `analytics-copy.ts`.

Prop: `v-model:period`, `kpis`, `intervals`, `requestSeries`, `statusSeries`, `countries`, `hosts`, `changes`, `range`, `defaultExpanded`, `loading`, `error`, `refetching`, `defaultSearch`.

Event: `update:period`, `retry`.

**Metrics (`parts/metrics-page.vue`).** The Metrics page takes its data the same way; `MetricsPageData`, `MetricsEventsFilters` and `useMetricsFigures` are exported from `metrics-figures.ts`, and the `Product` and `Period` shapes from `metrics-data.ts`. Left out, `products`, `periods` and `filterProperties` fall back to the sample and `data` to seeded sample figures (never while `loading` or `error` is set).

Prop / model: `products`, `periods`, `data`, `filterProperties`, `customRange`, `loading`, `error`, `v-model:product`, `v-model:view`, `v-model:period`, `v-model:range`, `v-model:filters`.

Event: `view-events`, `retry`.

The queries the card menus copy run as-is against the Azion Real-Time Metrics API (`POST /v4/metrics/graphql`). What the API expects, so a live page asks for the right shapes:

Card: Requests over time, Status codes, Requests by country, Top hosts.

- Every query takes `limit` and `filter: { tsRange: { begin, end } }`; an aggregate needs `groupBy`, and a ranked list orders by the aggregate (`sum_DESC`), never by the measured field (`requests_DESC` is rejected).
- Timestamps are ISO 8601 in UTC **without** the trailing `Z` (`2026-11-13T11:00:00`); the block strips a `Z` and milliseconds from `range` before it writes the query.
- `resample: { function: sum, points: 96 }` returns a fixed number of points for a time series, so a long period does not come back as thousands of rows.
- One query returns at most 10,000 rows (`limit: 10000`).
- Data transferred is `aggregate: { sum: bytesSent }`; the Functions product reads `functionsMetrics` (`sum: invocations`) and Edge DNS reads `idnsQueriesMetrics`.

Every prop, event and type, with the go-live code: [dashboard-analytics/api.md](dashboard-analytics/api.md#data).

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

- `Default` — primary (the files below)
- `Loading` — While the first response loads, every tile, chart and the table hold their place with a Skeleton, so the grid does not reflow when data arrives.
- `Refetching` — The period reloads over figures already shown (a new period, a Refresh): the tiles, charts and table keep their data and every chart holds its previous render at reduced opacity, so nothing jumps to a Skeleton.
- `Empty` — No traffic in the period. The tiles show a dash with no delta or trend, and each card keeps its box with an EmptyState that says nothing was recorded.
- `HostsNoMatch` — A Top hosts free-text filter token that matches no host or service: every other card keeps its figures, and the table keeps its header and PropertyFilter over a ListState, No matching rows.
- `Error` — The request for the period failed: one danger `Alert` under the page heading names what did not load and offers Try again; the tiles read as dashes over a quiet band and every card keeps its header over a quiet gray band with no words.
- `Metrics` — Real-time metrics per product: a PageTabs strip switches between Applications, Functions, Firewall, DNS and Data stream, and a Period Select in the page header (Last hour, Last 24 hours, Last 7 days, Last 30 days, Custom range with a DateRangePicker) drives every region. A filter bar (a PropertyFilter of the fields the page passes) and a View in Events button that emits the slice on screen sit under the tabs; the products, periods and figures come in as props, the sample only when left out. Each product shows its own four StatTiles with sparkline and change against the previous period, over four ChartCards of area, line or stacked bar Charts that share one crosshair. Products with more than one dashboard add a ToggleGroup under the tabs: Applications switches between Overview, Status codes (the status card over a status and upstream status table whose PropertyFilter takes free text and a 2xx, 3xx, 4xx, 5xx Status class property) and Request breakdown (an IP address table with a PropertyFilter); Firewall adds Denied sources. Every card menu copies its GraphQL query and exports its rows as CSV.
- `Expanded` — The Requests over time card opened from its Expand button: a large Dialog with the card title and its description, the Line or Bar ToggleGroup shared with the card, and the chart at a 420px plot (the table card opens with ten rows per page). Closing it returns focus to Expand. Every card's menu works: Copy query copies the card's GraphQL query and Download CSV downloads its rows, each confirmed by a toast.
- `MetricsOverview` — The real-time metrics landing page across products: a Period Select and a Refresh button in the page header, six StatTiles (requests, data transferred, cache offload, status 5xx, requests denied, function invocations) with sparkline and change, and six highlight ChartCards from Applications, Firewall and Functions. Each card keeps the full header (Sum Tag, Line or Bar ToggleGroup, Expand into a large Dialog, Copy query and Download CSV) and ends in a footer Link to its product dashboard (Open Applications dashboard).
- `Usage` — Consumption instead of traffic quality: the Data usage page, whose Period Select drives six StatTiles (requests, data transferred, jobs run, images processed, requests inspected, logs exported) with a sparkline and the change against the previous period, then data transferred this period over the previous one as two series, a labeled horizontal bar Chart ranking projects by data transferred, and a filterable, paginated DataTable of requests and data transferred per project.

Each variant is the same screen in another state: `get_block("dashboard/dashboard-analytics", { variant })`, or the file under `blocks/dashboard/dashboard-analytics/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add dashboard/dashboard-analytics`, or read every file on [dashboard-analytics/code.md](dashboard-analytics/code.md).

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
