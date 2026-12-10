# DashboardServiceMonitoring (`dashboard/dashboard-service-monitoring`)

> The service monitoring dashboard pattern: a PageHeader with the one window ToggleGroup, status tiles with sparklines, multi-series charts and an alert rail. One StatTile per service carries its p95 latency, the change against the previous period and a sparkline, with a StatusIndicator naming its state in words. Below, Latency (p50, p95, p99) and Error rate (Status 4xx, Status 5xx) sit in ChartCards as multi-series line Charts read over that window, while an Open alerts rail holds the right edge: a fixed-width column that scrolls on its own, independent of the tiles and charts, listing each alert as a whole-row Item link to the alert in an Item.Group with a severity Tag. Under the xl breakpoint the rail folds below the charts and the page scrolls as one. Built from `PageHeader`, `StatTile`, `StatusIndicator`, `ChartCard`, `Chart`, `ToggleGroup`, `Hint`, `Item`, `Tag`, `Skeleton`, `EmptyState` and `Alert`. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main. Its root carries data-layout-fill and scrolls itself: from xl the charts and the alerts rail scroll on their own; below xl the page scrolls as one.

- Surface: app
- Source: `blocks/dashboard/dashboard-service-monitoring/dashboard-service-monitoring.vue` in `@aziontech/ui`
- MCP: `get_block("dashboard/dashboard-service-monitoring")`
- Components: [Alert](../../components/alert.md), [Chart](../../components/chart.md), [ChartCard](../../components/chart-card.md), [EmptyState](../../components/empty-state.md), [Hint](../../components/hint.md), [Item](../../components/item.md), [Link](../../components/link.md), [PageHeader](../../components/page-header.md), [Skeleton](../../components/skeleton.md), [StatTile](../../components/stat-tile.md), [StatusIndicator](../../components/status-indicator.md), [Tag](../../components/tag.md), [ToggleGroup](../../components/toggle-group.md), `use-locale`
- Skills: `azion-ui-data-viz`, `azion-ui-states`

## Asked as

service monitoring; monitoring dashboard; latency p95; error rate; uptime; service health; observability; monitoramento; painel de monitoramento; latência; latency percentiles; error rate per service

The page an on-call engineer keeps open: is every service up, how fast is it answering, how many
requests fail, and which alerts are open right now. One tile per service states its p95 latency and
its state in words; latency percentiles and error rates sit in two charts read over one window; the
open alerts live in a rail on the right that scrolls on its own, so the alerts stay in view while the
reader studies a chart.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`. Its root carries `data-layout-fill`, so the layout's `main` stops scrolling and the root fills it: from `xl` the charts column and the alerts rail scroll on their own; below `xl` the root itself scrolls, so the page still scrolls as one (`h-dvh` only sizes a standalone preview). The root is `relative`, so an absolutely positioned descendant (a visually hidden label, a chart tooltip) stays inside the scroller instead of stretching the document under it, and the root is the only scroller on a phone.

## When to use

- Use dashboard-service-monitoring for latency percentiles, error rates and live state per service.
- The reader watches a known set of services for state changes and threshold breaches.
- Latency percentiles and error rates matter more than volume.
- Open alerts need to stay visible next to the evidence.

## When not to use

- Volume and status codes over a longer period: use `dashboard/dashboard-analytics`.
- Alert triage by severity with a full queue and trends: use `dashboard/dashboard-alerts`.
- One experience score with bands: use `dashboard/dashboard-health-score`.

## Building blocks

### A. Page heading and window — `PageHeader` (required)

Title `Service monitoring` with one sentence on what the page shows, in the standard `layout-column`
of the charts pane. Its actions hold the one window control (section F) that every tile and chart reads.

### B. Service tiles — `StatTile` (required)

One tile per service: its name, p95 latency, the change `p95 latency vs previous 24 hours` and a
sparkline. Latency rising is bad, so every tile passes `inverse`.

### C. Service state — `StatusIndicator` (required)

In each tile's aside: `Operational`, `Degraded` or `Down`, with its status color. The state is a word,
so a tile is never read by color alone.

### D. Charts — `ChartCard` (required)

`Latency` and `Error rate`, stacked one over the other beside the rail at wide screens.

### E. Definitions — `Hint` (required)

On each chart title, defining the percentiles or the error rate.

### F. Window — `ToggleGroup` (required)

`1h`, `6h`, `24h`, one control in the page heading named `Window`. It drives the tiles' comparison
label (`p95 latency vs previous 6 hours`) and both charts, so every region reads the same window. It
stays usable while the data loads.

### G. Latency and error rate — `Chart` (required)

Multi-series lines: `p50`, `p95`, `p99` for latency; `Status 4xx`, `Status 5xx` for errors. Percentiles
are an ordered set; keep them in that order in the legend and tooltip.

### H. Alert level — `Tag` (required)

The count beside `Open alerts`, and each alert's level (`Critical`, `Warning`, `Info`) with its
severity.

### I. Loading placeholders — `Skeleton` (required)

Holds the rail's rows during the first load.

### J. Alert rail — `Item` (required)

Each open alert is an `Item` with `href` to the alert's page (`/alerts/stage-5xx`) in an `Item.Group`
labelled `Open alerts`: the threshold that tripped (`Status 5xx above 5%`), the service and when it
opened. The whole row is the link. The rail is a fixed-width column that scrolls
independently; under the `xl` breakpoint it folds below the charts and the page scrolls as one.

### K. Empty regions — `EmptyState` (required)

`No traffic yet` / `Latency appears here once a service serves requests.` in the charts, and
`No open alerts` / `Alerts appear here when a service crosses a threshold.` in the rail.

### L. Load failure — `Alert` (required)

When `error` is set, one danger `Alert` under the page heading says `Couldn't load <page>.` followed by the message, with Retry, which emits `retry`. Every region keeps its header and shows a quiet gray band in place of its content, with no words: the one page alert carries the message (OD-1129-10), and each tile shows a dash over a neutral `Couldn't load` band, so one failed request reads as one problem instead of a wall of red banners.

### M. Jump to the open alerts — `Link` (required below `xl`)

Below `xl` the Open alerts rail follows the tiles and the charts, so a `Link` under the page heading
(`3 open alerts`) jumps to it; at `xl` the rail sits beside the content and the link hides.

## Data

The block takes its records through props and emits every action; it fetches nothing. `ServiceMonitoringService`, `ServiceMonitoringSeriesData`, `ServiceMonitoringAlert`, `ServiceMonitoringWindow` and `ServiceMonitoringDashboardProps` are exported from `dashboard-service-monitoring.vue`, and `sample.ts` holds the sample services, series and alerts the block renders when a data prop is left out (and never while `loading` or `error` is set).

| Prop / model     | Type                               | What it does                                                                                                                    |
| ---------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `services`       | `ServiceMonitoringService[]`       | One tile per service. A service with `latency: null` shows a dash and no state.                                                 |
| `latency`        | `ServiceMonitoringSeriesData`      | The `p50`, `p95` and `p99` lines over the window. No series is the `No traffic yet` empty chart.                                |
| `errorRate`      | `ServiceMonitoringSeriesData`      | The `Status 4xx` and `Status 5xx` lines over the window.                                                                        |
| `alerts`         | `ServiceMonitoringAlert[]`         | The open alerts in the rail. Pass `[]` for `No open alerts`.                                                                    |
| `loading`        | `boolean`                          | The window is loading: the tiles, both charts and the rail hold Skeletons; the window switch stays usable.                      |
| `error`          | `string`                           | Why the period could not load; one danger `Alert` under the heading shows it with Retry, and the regions show a quiet gray band |
| `labels`         | `ServiceMonitoringDashboardLabels` | Copy that replaces the English defaults, key by key (`service-monitoring-copy.ts`).                                             |
| `v-model:window` | `'1h' \| '6h' \| '24h'`            | The window every tile and chart reads; refetch when it changes. Defaults to `24h`.                                              |

| Event   | Payload   | When                             |
| ------- | --------- | -------------------------------- |
| `retry` | `(event)` | Retry in the page's error alert. |

Each alert row links to `/alerts/<id>`; point it at your alert page. To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import DashboardServiceMonitoring, {
    type ServiceMonitoringWindow
  } from './dashboard-service-monitoring.vue'

  const range = ref<ServiceMonitoringWindow>('24h')
  const { data, pending, error, refresh } = useServiceMetrics(range)
</script>

<template>
  <DashboardServiceMonitoring
    v-model:window="range"
    :services="data?.services ?? []"
    :latency="data?.latency"
    :error-rate="data?.errorRate"
    :alerts="data?.alerts ?? []"
    :loading="pending"
    :error="error ? 'Check your connection and retry.' : ''"
    @retry="refresh"
  />
</template>
```

Then delete `sample.ts` and its import.

## Do

- Write the service state in words in every tile.
- Keep alerts in a rail that stays in view; fold it below the charts on narrow screens.
- Title an alert with the threshold that tripped, not with a generic name.
- Drive every tile and chart from the one window in the page heading.
- Mark the page root with `data-layout-fill` and let it scroll (`overflow-y-auto`), so the panes scroll on their own at `xl` and the page scrolls as one below it.

## Don't

- Don't average latency into one line; show the percentiles.
- Don't use the status colors for percentile series.
- Don't make the rail scroll the page with it at wide screens.
- Don't give a chart a window of its own.
- Don't hide the rail when there are no alerts; say `No open alerts`.

## Copy

- **Translate or reword through `labels`:** every string lives in `service-monitoring-copy.ts`; pass `labels` with any key (`{ latencyTitle: 'Latência' }`) to replace it.
- **Service state:** one word. `Operational`, `Degraded`, `Down`.
- **Delta label:** what is compared. `p95 latency vs previous 24 hours`.
- **Alert title:** metric, comparison, threshold with unit. `p95 latency above 800 ms`.
- **Alert time:** relative. `12 minutes ago`.
- **Empty rail:** `No open alerts` / `Alerts appear here when a service crosses a threshold.`

## Accessibility

- The window `ToggleGroup` is named `Window`; the page has one `h1` from `PageHeader`, and `Open alerts` is an `h2` under it.
- The rail's `Item.Group` has `aria-label="Open alerts"`. An independently scrolling region must be reachable by keyboard.
- The rail's scroll container is a `region` labelled by the `Open alerts` heading with `tabindex="0"`, so a keyboard user can scroll it in every browser.
- State and level are words (`StatusIndicator`, `Tag`), never color alone.
- Latency figures use `tabular-nums`.

## States

- Default: services reporting, both charts populated, open alerts in the rail.
- Loading: `loading`; every tile, both charts and the rail hold Skeletons; the window switch stays usable.
- Empty: no traffic yet (`latency: null` per service, no series, `alerts: []`); tiles show a dash, both charts say metrics appear once a service serves requests, and the rail reads `No open alerts`.
- Error: `error` is set; one danger `Alert` under the heading names what did not load, carries the message and offers Retry; tiles show a dash over a quiet band and every region keeps its header over a quiet gray band

## Related

- `dashboard/dashboard-alerts` — the full alert queue with severity trends.
- `dashboard/dashboard-health-score` — the same services as one experience score.
- `dashboard/dashboard-analytics` — volume and status codes over a longer period.

## Variants

- `Default` — primary (the code below)
- `Loading` — The first load: every tile, both charts and the rail hold Skeletons, and the window switches stay usable.
- `Empty` — No traffic yet: the tiles show a dash, both charts explain that metrics appear once a service serves requests, and the rail reads No open alerts.
- `Error` — The request for the window failed: one danger `Alert` under the page heading names what did not load and offers Retry; the tiles read as dashes over a quiet band and every card keeps its header over a quiet gray band with no words.

Each variant is the same screen in another state: `get_block("dashboard/dashboard-service-monitoring", { variant })`, or the file under `blocks/dashboard/dashboard-service-monitoring/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import type { ChartSeries } from '@aziontech/ui/chart'
  import Link from '@aziontech/ui/link'
  import PageHeader from '@aziontech/ui/page-header'
  import type { StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'
  import type { TagSeverity } from '@aziontech/ui/tag'
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { computed } from 'vue'

  import MetricChartCard from './parts/metric-chart-card.vue'
  import OpenAlerts from './parts/open-alerts.vue'
  import ServiceTiles from './parts/service-tiles.vue'
  import { SERVICE_MONITORING_COPY, type ServiceMonitoringCopy } from './service-monitoring-copy'
  import { useDashboardServiceMonitoring } from './use-dashboard-service-monitoring'

  /** The window every tile and chart reads. */
  export type ServiceMonitoringWindow = '1h' | '6h' | '24h'

  /** One service tile. */
  export interface ServiceMonitoringService {
    /** Stable key. */
    id: string
    /** Service name, the tile label. */
    name: string
    /** State in words with its status color; hidden while the service has no latency. */
    status: { label: string; severity: StatusIndicatorSeverity }
    /** p95 latency in milliseconds; null before the service serves traffic. */
    latency: number | null
    /** Change of p95 latency against the previous window, in percent. */
    delta: number | null
    /** p95 latency over the window, for the sparkline, null for an interval with no data. */
    trend: (number | null)[]
  }

  /** The series of one chart over the window. */
  export interface ServiceMonitoringSeriesData {
    /** One label per point of the x axis. */
    labels: string[]
    /** The lines of the chart. */
    series: ChartSeries[]
  }

  /** One open alert in the rail. */
  export interface ServiceMonitoringAlert {
    /** Stable key, used in the alert link. */
    id: string
    /** Color of the level tag. */
    severity: TagSeverity
    /** Level in words. */
    level: string
    /** The threshold that tripped. */
    title: string
    /** The service the alert belongs to. */
    service: string
    /** When the alert opened, relative. */
    openedAt: string
  }

  /** Copy that replaces the English defaults, key by key. */
  export type ServiceMonitoringDashboardLabels = Partial<ServiceMonitoringCopy>

  export interface ServiceMonitoringDashboardProps {
    /** One tile per service. Left out, the sample renders. */
    services?: ServiceMonitoringService[]
    /** Latency percentiles over the window. Left out, the sample renders. */
    latency?: ServiceMonitoringSeriesData
    /** Error rates over the window. Left out, the sample renders. */
    errorRate?: ServiceMonitoringSeriesData
    /** The alerts still open; pass an empty list when none is. Left out, the sample renders. */
    alerts?: ServiceMonitoringAlert[]
    /** The metrics for the window are loading. */
    loading?: boolean
    /** Why the metrics could not load, shown after what did not load in each danger alert. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: ServiceMonitoringDashboardLabels
  }

  const props = withDefaults(defineProps<ServiceMonitoringDashboardProps>(), {
    services: undefined,
    latency: undefined,
    errorRate: undefined,
    alerts: undefined,
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
  }>()

  const timeWindow = defineModel<ServiceMonitoringWindow>('window', { default: '24h' })

  const copy = computed<ServiceMonitoringCopy>(() => ({
    ...SERVICE_MONITORING_COPY,
    ...props.labels
  }))

  const { services, latency, errorRate, alerts, deltaLabel, formatLatency, formatRate } =
    useDashboardServiceMonitoring(
      () => props,
      timeWindow,
      () => copy.value
    )

  const windows = computed(() => [
    { label: copy.value.window1h, value: '1h' },
    { label: copy.value.window6h, value: '6h' },
    { label: copy.value.window24h, value: '24h' }
  ])
</script>

<template>
  <div
    data-layout-fill
    class="relative flex h-dvh min-w-0 flex-col overflow-y-auto xl:flex-row"
  >
    <div class="layout-boundary flex min-w-0 flex-1 flex-col xl:overflow-y-auto">
      <div class="layout-column flex min-w-0 flex-col gap-(--layout-group-gap)">
        <PageHeader
          :title="copy.title"
          :description="copy.description"
        >
          <template #actions>
            <ToggleGroup
              v-model="timeWindow"
              :options="windows"
              size="medium"
              :aria-label="copy.window"
            />
          </template>
        </PageHeader>
        <Alert
          v-if="error"
          severity="danger"
          :label="copy.loadError(error)"
          :action-label="copy.retry"
          data-testid="dashboard-service-monitoring__error"
          @action="(event: MouseEvent) => emit('retry', event)"
        />
        <div
          v-if="!loading && !error && alerts.length"
          class="self-start xl:hidden"
        >
          <Link
            href="#open-alerts"
            icon="az az-arrow-down"
            size="medium"
            :label="copy.openAlertsLink(alerts.length)"
          />
        </div>
        <ServiceTiles
          :services="services"
          :delta-label="deltaLabel"
          :loading="loading"
          :error="error"
        />

        <div class="grid min-w-0 grid-cols-1 gap-(--spacing-md) [--chart-grid-columns:1]">
          <MetricChartCard
            :title="copy.latencyTitle"
            :hint="copy.latencyHint"
            :data="latency"
            :format-value="formatLatency"
            :empty-description="copy.latencyEmpty"
            :labels="labels"
            :loading="loading"
            :error="error"
          />

          <MetricChartCard
            :title="copy.errorRateTitle"
            :hint="copy.errorRateHint"
            :data="errorRate"
            :format-value="formatRate"
            :empty-description="copy.errorRateEmpty"
            :labels="labels"
            :loading="loading"
            :error="error"
          />
        </div>
      </div>
    </div>

    <OpenAlerts
      :alerts="alerts"
      :loading="loading"
      :error="error"
      :labels="labels"
    />
  </div>
</template>
```

## `sample.ts`

```ts
import type {
  ServiceMonitoringAlert,
  ServiceMonitoringSeriesData,
  ServiceMonitoringService,
  ServiceMonitoringWindow
} from './dashboard-service-monitoring.vue'

export const sampleServices: ServiceMonitoringService[] = [
  {
    id: 'web-app-prod',
    name: 'web-app-prod',
    status: { label: 'Operational', severity: 'success' },
    latency: 142,
    delta: 5.5,
    trend: [
      150.67, 152.6, 143.48, 150.61, 171.97, 134.75, 156.49, 120.43, 137.84, 138.04, 133.41, 128.77,
      110.63, 113.94, 104.35, 120.48, 140.39, 121.08, 150.68, 147.66, 156.97, 145.05, 167.95, 182.61
    ]
  },
  {
    id: 'web-app-eu-prod',
    name: 'web-app-eu-prod',
    status: { label: 'Degraded', severity: 'warning' },
    latency: 860,
    delta: 2.25,
    trend: [
      828.11, 694.93, 849.69, 857.09, 741.51, 859.84, 983.53, 944.1, 1050.31, 856.9, 1024.47,
      900.75, 1097.77, 979.12, 1039.02, 821.14, 907.25, 785.34, 823.67, 898.16, 865.15, 720.38,
      683.48, 658.36
    ]
  },
  {
    id: 'web-app-staging',
    name: 'web-app-staging',
    status: { label: 'Down', severity: 'danger' },
    latency: 2310,
    delta: -12.04,
    trend: [
      2104.28, 2300.85, 2301.59, 2409.15, 2402.99, 2401.06, 2617.89, 2745.05, 2768.72, 2277.7,
      2220.83, 2286.36, 2675.38, 1939.18, 2500.95, 2209.39, 1780.76, 1665.79, 1874.18, 2302.54,
      1891.4, 1910.35, 2044.63, 2247.64
    ]
  },
  {
    id: 'campaign-landing',
    name: 'campaign-landing',
    status: { label: 'Operational', severity: 'success' },
    latency: 98,
    delta: 10.54,
    trend: [
      105.49, 103.1, 103.58, 93.83, 87.47, 87.63, 72.17, 72.04, 94.71, 87.34, 70.53, 79.32, 88.95,
      106.75, 96.26, 114.14, 119.03, 120.22, 107.42, 116.74, 108.78, 111.72, 96.77, 101.55
    ]
  },
  {
    id: 'docs-site',
    name: 'docs-site',
    status: { label: 'Operational', severity: 'success' },
    latency: 121,
    delta: -8.03,
    trend: [
      96.77, 120.51, 110.12, 101.64, 120.94, 126.42, 134.79, 134.1, 151.8, 122.97, 143.1, 128.14,
      147.52, 124.23, 148.85, 124.28, 104.73, 124.28, 113.74, 96.17, 113.13, 109.24, 115.93, 104.17
    ]
  },
  {
    id: 'api-gateway',
    name: 'api-gateway',
    status: { label: 'Operational', severity: 'success' },
    latency: 176,
    delta: -9.49,
    trend: [
      186.03, 178.2, 150.11, 171.27, 172.52, 148.71, 162.95, 162.72, 175.66, 169.93, 168.56, 134.98,
      177.79, 176.51, 198.4, 164.09, 195.65, 189.51, 192.61, 187.06, 226.81, 177.96, 200.99, 193.54
    ]
  }
]

export const sampleIdleServices: ServiceMonitoringService[] = sampleServices.map((service) => ({
  ...service,
  latency: null,
  delta: null,
  trend: service.trend.map(() => null)
}))

export const sampleLatency: Record<ServiceMonitoringWindow, ServiceMonitoringSeriesData> = {
  '1h': {
    labels: [
      '10:05',
      '10:10',
      '10:15',
      '10:20',
      '10:25',
      '10:30',
      '10:35',
      '10:40',
      '10:45',
      '10:50',
      '10:55',
      '11:00'
    ],
    series: [
      {
        id: 'p50',
        name: 'p50',
        values: [
          127.92, 94.53, 97.31, 107.2, 97.36, 110.69, 100.89, 146.8, 146.33, 157.18, 125.77, 147.95
        ]
      },
      {
        id: 'p95',
        name: 'p95',
        values: [
          374.75, 373.91, 308.53, 443.04, 485.87, 397.39, 521.52, 468.61, 397.76, 496.69, 440.19,
          312.62
        ]
      },
      {
        id: 'p99',
        name: 'p99',
        values: [
          1165.45, 930.06, 842.26, 817.89, 883.2, 619.11, 793.63, 920.73, 881.72, 909.44, 1103.83,
          1106.58
        ]
      }
    ]
  },
  '6h': {
    labels: [
      '05:15',
      '05:30',
      '05:45',
      '06:00',
      '06:15',
      '06:30',
      '06:45',
      '07:00',
      '07:15',
      '07:30',
      '07:45',
      '08:00',
      '08:15',
      '08:30',
      '08:45',
      '09:00',
      '09:15',
      '09:30',
      '09:45',
      '10:00',
      '10:15',
      '10:30',
      '10:45',
      '11:00'
    ],
    series: [
      {
        id: 'p50',
        name: 'p50',
        values: [
          109.27, 121.76, 123.83, 136.32, 143.34, 126.41, 154.32, 161.25, 154.04, 126.59, 144.91,
          125.14, 123.9, 119.48, 136.03, 112.46, 100.17, 114.2, 92.48, 119.49, 102.27, 88.73, 88.59,
          106.46
        ]
      },
      {
        id: 'p95',
        name: 'p95',
        values: [
          360.16, 409.41, 410.82, 451.7, 420.29, 510.08, 543.55, 480.85, 517.95, 504.78, 469.87,
          512.06, 362.62, 389.29, 367.81, 440.34, 315.09, 286.34, 386.74, 318.29, 345.86, 293.6,
          390.07, 443.49
        ]
      },
      {
        id: 'p99',
        name: 'p99',
        values: [
          734.58, 794.77, 703.1, 706.89, 825.77, 691.9, 1007.2, 756.71, 1078.27, 1008.97, 869.74,
          1151.69, 1154.72, 1189.48, 1059.71, 1151.21, 989.75, 959.28, 1019.08, 879.11, 885.64,
          909.6, 768.14, 801.24
        ]
      }
    ]
  },
  '24h': {
    labels: [
      '12:00',
      '13:00',
      '14:00',
      '15:00',
      '16:00',
      '17:00',
      '18:00',
      '19:00',
      '20:00',
      '21:00',
      '22:00',
      '23:00',
      '00:00',
      '01:00',
      '02:00',
      '03:00',
      '04:00',
      '05:00',
      '06:00',
      '07:00',
      '08:00',
      '09:00',
      '10:00',
      '11:00'
    ],
    series: [
      {
        id: 'p50',
        name: 'p50',
        values: [
          113.92, 125.96, 114.96, 117.02, 113.25, 103.18, 118.59, 90.7, 90.48, 105.94, 98.49,
          104.23, 147.72, 147.56, 122.78, 148.06, 149.49, 161.4, 152.31, 134.62, 146.18, 127.38,
          127.85, 128.51
        ]
      },
      {
        id: 'p95',
        name: 'p95',
        values: [
          299.24, 390.05, 365.72, 431.21, 381.87, 406.48, 400.03, 508, 525.04, 509.32, 479.46,
          464.04, 426.39, 499.62, 517.73, 381.34, 355.4, 386.17, 409.9, 376.56, 297.01, 355.75,
          359.71, 364.61
        ]
      },
      {
        id: 'p99',
        name: 'p99',
        values: [
          691.25, 878.67, 869.6, 771.26, 1011.27, 1045.81, 1131.15, 1084.49, 923.34, 921.95, 983.26,
          948.46, 1047, 1003.13, 1065.87, 855.97, 895.38, 925.79, 809.96, 798.72, 711.55, 898.95,
          605.55, 837.83
        ]
      }
    ]
  }
}

export const sampleErrorRate: Record<ServiceMonitoringWindow, ServiceMonitoringSeriesData> = {
  '1h': {
    labels: [
      '10:05',
      '10:10',
      '10:15',
      '10:20',
      '10:25',
      '10:30',
      '10:35',
      '10:40',
      '10:45',
      '10:50',
      '10:55',
      '11:00'
    ],
    series: [
      {
        id: '4xx',
        name: 'Status 4xx',
        color: 'warning',
        values: [2.03, 2.59, 2.38, 3.54, 2.62, 2.35, 2.53, 1.88, 1.6, 1.4, 1.69, 1.94]
      },
      {
        id: '5xx',
        name: 'Status 5xx',
        color: 'danger',
        values: [0.61, 0.63, 0.53, 0.66, 0.62, 0.85, 0.59, 0.54, 0.58, 0.48, 0.43, 0.37]
      }
    ]
  },
  '6h': {
    labels: [
      '05:15',
      '05:30',
      '05:45',
      '06:00',
      '06:15',
      '06:30',
      '06:45',
      '07:00',
      '07:15',
      '07:30',
      '07:45',
      '08:00',
      '08:15',
      '08:30',
      '08:45',
      '09:00',
      '09:15',
      '09:30',
      '09:45',
      '10:00',
      '10:15',
      '10:30',
      '10:45',
      '11:00'
    ],
    series: [
      {
        id: '4xx',
        name: 'Status 4xx',
        color: 'warning',
        values: [
          2.36, 2.73, 2.19, 3.04, 2.31, 1.76, 2.1, 2.4, 1.56, 2.22, 2.12, 1.94, 2.31, 1.6, 2.4,
          2.64, 1.89, 2.95, 3.15, 2.5, 3.12, 3.47, 2.53, 3.37
        ]
      },
      {
        id: '5xx',
        name: 'Status 5xx',
        color: 'danger',
        values: [
          0.63, 0.66, 0.71, 0.64, 0.81, 0.76, 0.66, 0.59, 0.68, 0.57, 0.59, 0.41, 0.57, 0.46, 0.36,
          0.6, 0.64, 0.53, 0.45, 0.54, 0.5, 0.67, 0.56, 0.72
        ]
      }
    ]
  },
  '24h': {
    labels: [
      '12:00',
      '13:00',
      '14:00',
      '15:00',
      '16:00',
      '17:00',
      '18:00',
      '19:00',
      '20:00',
      '21:00',
      '22:00',
      '23:00',
      '00:00',
      '01:00',
      '02:00',
      '03:00',
      '04:00',
      '05:00',
      '06:00',
      '07:00',
      '08:00',
      '09:00',
      '10:00',
      '11:00'
    ],
    series: [
      {
        id: '4xx',
        name: 'Status 4xx',
        color: 'warning',
        values: [
          3.3, 2.66, 2.63, 2.54, 2.66, 2.89, 3.1, 2.84, 2.19, 2.01, 2.54, 2.62, 1.77, 1.9, 2.06,
          1.9, 2.16, 1.45, 1.44, 2.19, 2.47, 1.96, 2.03, 2.58
        ]
      },
      {
        id: '5xx',
        name: 'Status 5xx',
        color: 'danger',
        values: [
          0.57, 0.45, 0.64, 0.48, 0.59, 0.75, 0.75, 0.73, 0.65, 0.64, 0.82, 0.66, 0.81, 0.67, 0.7,
          0.62, 0.56, 0.48, 0.39, 0.54, 0.44, 0.45, 0.31, 0.49
        ]
      }
    ]
  }
}

export const sampleAlerts: ServiceMonitoringAlert[] = [
  {
    id: 'stage-5xx',
    severity: 'danger',
    level: 'Critical',
    title: 'Status 5xx above 5%',
    service: 'web-app-staging',
    openedAt: '2026-11-10T11:48:00Z'
  },
  {
    id: 'eu-latency',
    severity: 'warning',
    level: 'Warning',
    title: 'p95 latency above 800 ms',
    service: 'web-app-eu-prod',
    openedAt: '2026-11-10T11:26:00Z'
  },
  {
    id: 'eu-upstream',
    severity: 'warning',
    level: 'Warning',
    title: 'Upstream timeouts rising',
    service: 'web-app-eu-prod',
    openedAt: '2026-11-10T11:00:00Z'
  },
  {
    id: 'docs-disk',
    severity: 'info',
    level: 'Info',
    title: 'Disk usage above 80%',
    service: 'docs-site',
    openedAt: '2026-11-10T09:00:00Z'
  }
]
```

## `service-monitoring-copy.ts`

```ts
export const SERVICE_MONITORING_COPY = {
  title: 'Service monitoring',
  description: 'Latency and error rate of every service, with the alerts still open.',
  window: 'Window',
  window1h: '1h',
  window6h: '6h',
  window24h: '24h',
  loadError: (reason: string) => `Couldn't load service monitoring. ${reason}`,
  retry: 'Retry',
  openAlertsLink: (count: number) => (count === 1 ? '1 open alert' : `${count} open alerts`),

  deltaLabel1h: 'p95 latency vs previous hour',
  deltaLabel6h: 'p95 latency vs previous 6 hours',
  deltaLabel24h: 'p95 latency vs previous 24 hours',

  latencyTitle: 'Latency',
  latencyHint: 'Time to the first byte, by percentile, across every service.',
  latencyEmpty: 'Latency appears here once a service serves requests.',
  errorRateTitle: 'Error rate',
  errorRateHint: 'Share of responses with a 4xx or 5xx status, across every service.',
  errorRateEmpty: 'Error rates appear here once a service serves requests.',
  chartEmptyTitle: 'No traffic yet',

  openAlerts: 'Open alerts',
  openedAgo: (when: string) => `Opened ${when}`,
  noOpenAlertsTitle: 'No open alerts',
  noOpenAlertsDescription: 'Alerts appear here when a service crosses a threshold.'
}

export type ServiceMonitoringCopy = typeof SERVICE_MONITORING_COPY
```

## `use-dashboard-service-monitoring.ts`

```ts
import { useLocale } from '@aziontech/ui/use-locale'
import { computed, type ComputedRef, type Ref } from 'vue'

import type {
  ServiceMonitoringAlert,
  ServiceMonitoringDashboardProps,
  ServiceMonitoringSeriesData,
  ServiceMonitoringService,
  ServiceMonitoringWindow
} from './dashboard-service-monitoring.vue'
import { sampleAlerts, sampleErrorRate, sampleLatency, sampleServices } from './sample'
import type { ServiceMonitoringCopy } from './service-monitoring-copy'

const noSeries: ServiceMonitoringSeriesData = { labels: [], series: [] }

const deltaKeys = {
  '1h': 'deltaLabel1h',
  '6h': 'deltaLabel6h',
  '24h': 'deltaLabel24h'
} as const satisfies Record<ServiceMonitoringWindow, keyof ServiceMonitoringCopy>

export interface UseDashboardServiceMonitoringReturn {
  /** One tile per service. */
  services: ComputedRef<ServiceMonitoringService[]>
  /** Latency percentiles over the window. */
  latency: ComputedRef<ServiceMonitoringSeriesData>
  /** Error rates over the window. */
  errorRate: ComputedRef<ServiceMonitoringSeriesData>
  /** The alerts still open. */
  alerts: ComputedRef<ServiceMonitoringAlert[]>
  /** What a tile's delta compares against. */
  deltaLabel: ComputedRef<string>
  /** Formats a latency in milliseconds. */
  formatLatency: (value: number) => string
  /** Formats an error rate in percent. */
  formatRate: (value: number) => string
}

export function useDashboardServiceMonitoring(
  source: () => ServiceMonitoringDashboardProps,
  timeWindow: Ref<ServiceMonitoringWindow>,
  copy: () => ServiceMonitoringCopy
): UseDashboardServiceMonitoringReturn {
  const blocked = computed(() => !!source().loading || !!source().error)
  const services = computed(() => source().services ?? (blocked.value ? [] : sampleServices))
  const latency = computed(
    () => source().latency ?? (blocked.value ? noSeries : sampleLatency[timeWindow.value])
  )
  const errorRate = computed(
    () => source().errorRate ?? (blocked.value ? noSeries : sampleErrorRate[timeWindow.value])
  )
  const alerts = computed(() => source().alerts ?? (blocked.value ? [] : sampleAlerts))

  const deltaLabel = computed(() => copy()[deltaKeys[timeWindow.value]])

  const formatLatency = (value: number) => `${Math.round(value)} ms`
  const { formatNumber } = useLocale()
  const fixed = (value: number, digits: number) =>
    formatNumber(value, { minimumFractionDigits: digits, maximumFractionDigits: digits })
  const formatRate = (value: number) => {
    const digits = value === 0 || value >= 10 ? 0 : value >= 1 ? 1 : 2
    return `${fixed(value, digits)}%`
  }

  return { services, latency, errorRate, alerts, deltaLabel, formatLatency, formatRate }
}
```

## `parts/service-tiles.vue`

```ts
<script setup lang="ts">
  import StatTile from '@aziontech/ui/stat-tile'
  import StatusIndicator from '@aziontech/ui/status-indicator'

  import type { ServiceMonitoringService } from '../dashboard-service-monitoring.vue'

  export interface ServiceTilesProps {
    /** One tile per service. */
    services: ServiceMonitoringService[]
    /** What each tile's delta compares against. */
    deltaLabel: string
    /** The metrics for the window are loading. */
    loading?: boolean
    /** Why the metrics could not load. */
    error?: string
  }

  withDefaults(defineProps<ServiceTilesProps>(), {
    loading: false,
    error: ''
  })

  const PLACEHOLDER_TREND: (number | null)[] = [null]
  const tileTrend = (trend: (number | null)[]) => (trend.length ? trend : PLACEHOLDER_TREND)
  const formatLatencyFigure = (value: number) => String(Math.round(value))
</script>

<template>
  <ul class="m-0 grid list-none grid-cols-1 gap-(--spacing-md) p-0 lg:grid-cols-2 2xl:grid-cols-3">
    <li
      v-for="service in services"
      :key="service.id"
      class="flex min-w-0 flex-col"
    >
      <StatTile
        :label="service.name"
        :value="service.latency"
        :format-value="formatLatencyFigure"
        unit="ms"
        :delta="service.status.severity === 'danger' ? null : service.delta"
        :delta-label="deltaLabel"
        inverse
        :trend="tileTrend(service.trend)"
        :loading="loading"
        :error="error"
      >
        <template #aside>
          <StatusIndicator
            v-if="!loading && service.latency !== null"
            :severity="service.status.severity"
            :label="service.status.label"
          />
        </template>
      </StatTile>
    </li>
  </ul>
</template>
```

## `parts/metric-chart-card.vue`

```ts
<script setup lang="ts">
  import Chart from '@aziontech/ui/chart'
  import ChartCard from '@aziontech/ui/chart-card'
  import Hint from '@aziontech/ui/hint'
  import { computed } from 'vue'

  import type { ServiceMonitoringSeriesData } from '../dashboard-service-monitoring.vue'
  import { SERVICE_MONITORING_COPY, type ServiceMonitoringCopy } from '../service-monitoring-copy'

  export interface MetricChartCardProps {
    /** Card title. */
    title: string
    /** One sentence on what the chart measures. */
    hint: string
    /** The lines of the chart over the window. */
    data: ServiceMonitoringSeriesData
    /** Formats a value of the chart. */
    formatValue: (value: number) => string
    /** What the chart shows before any traffic. */
    emptyDescription: string
    /** The metrics for the window are loading. */
    loading?: boolean
    /** Why the metrics could not load; the card shows a quiet gray band. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ServiceMonitoringCopy>
  }

  const props = withDefaults(defineProps<MetricChartCardProps>(), {
    loading: false,
    error: '',
    labels: () => ({})
  })

  const copy = computed<ServiceMonitoringCopy>(() => ({
    ...SERVICE_MONITORING_COPY,
    ...props.labels
  }))
</script>

<template>
  <ChartCard :span="12">
    <ChartCard.Header>
      <span class="inline-flex min-w-0 items-center gap-(--spacing-2xs)">
        <ChartCard.Title>{{ title }}</ChartCard.Title>
        <Hint :content="hint" />
      </span>
    </ChartCard.Header>
    <ChartCard.Content>
      <div
        v-if="error"
        data-slot="unavailable-band"
        aria-hidden="true"
        class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
      />
      <Chart
        v-else
        :series="data.series"
        :labels="data.labels"
        :format-value="formatValue"
        :empty-title="copy.chartEmptyTitle"
        :empty-description="emptyDescription"
        :loading="loading"
      >
        <Chart.Grid />
        <Chart.Axis type="y" />
        <Chart.Axis type="x" />
        <Chart.Line />
        <Chart.Crosshair />
        <Chart.Tooltip />
        <Chart.Legend />
      </Chart>
    </ChartCard.Content>
  </ChartCard>
</template>
```

## `parts/open-alerts.vue`

```ts
<script setup lang="ts">
  import EmptyState from '@aziontech/ui/empty-state'
  import Item from '@aziontech/ui/item'
  import Skeleton from '@aziontech/ui/skeleton'
  import Tag from '@aziontech/ui/tag'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed } from 'vue'

  import type { ServiceMonitoringAlert } from '../dashboard-service-monitoring.vue'
  import { SERVICE_MONITORING_COPY, type ServiceMonitoringCopy } from '../service-monitoring-copy'

  export interface OpenAlertsProps {
    /** The alerts still open. */
    alerts: ServiceMonitoringAlert[]
    /** The alerts are loading. */
    loading?: boolean
    /** Why the alerts could not load; the rail shows a quiet gray band. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<ServiceMonitoringCopy>
  }

  const props = withDefaults(defineProps<OpenAlertsProps>(), {
    loading: false,
    error: '',
    labels: () => ({})
  })

  const copy = computed<ServiceMonitoringCopy>(() => ({
    ...SERVICE_MONITORING_COPY,
    ...props.labels
  }))

  const relativeTime = useLocale().formatRelativeTime
  const ago = (value: Date | string) => (value ? relativeTime(new Date(value)) : '')
</script>

<template>
  <aside
    id="open-alerts"
    aria-labelledby="open-alerts-title"
    class="flex min-h-0 min-w-0 flex-col border-t border-(--border-muted) bg-(--bg-surface) xl:w-(--container-sm) xl:shrink-0 xl:border-t-0 xl:border-s"
  >
    <div
      class="flex shrink-0 items-center justify-between gap-(--spacing-xs) border-b border-(--border-muted) p-(--spacing-md)"
    >
      <h2
        id="open-alerts-title"
        class="m-0 text-label-lg text-(--text-default)"
      >
        {{ copy.openAlerts }}
      </h2>
      <Tag
        v-if="!loading && alerts.length"
        :label="String(alerts.length)"
        severity="neutral"
        size="small"
      />
    </div>
    <div
      class="min-h-0 flex-1 p-(--spacing-md) focus-ring-inset xl:overflow-y-auto"
      role="region"
      aria-labelledby="open-alerts-title"
      tabindex="0"
    >
      <div
        v-if="error"
        data-slot="unavailable-band"
        aria-hidden="true"
        class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
      />
      <div
        v-else-if="loading"
        class="flex flex-col gap-(--spacing-lg)"
      >
        <Skeleton
          v-for="row in 4"
          :key="row"
          width="100%"
          height="3rem"
        />
      </div>
      <Item.Group
        v-else-if="alerts.length"
        :aria-label="copy.openAlerts"
      >
        <Item
          v-for="alert in alerts"
          :key="alert.id"
          :href="`/alerts/${alert.id}`"
          size="small"
        >
          <Item.Content>
            <Item.Title>{{ alert.title }}</Item.Title>
            <Item.Description>{{ alert.service }}</Item.Description>
            <Item.Description>{{ copy.openedAgo(ago(alert.openedAt)) }}</Item.Description>
          </Item.Content>
          <Item.Actions>
            <Tag
              :label="alert.level"
              :severity="alert.severity"
              size="small"
            />
          </Item.Actions>
        </Item>
      </Item.Group>
      <EmptyState
        :heading-level="3"
        v-else
        size="small"
        icon="az az-circle-check"
        :title="copy.noOpenAlertsTitle"
        :description="copy.noOpenAlertsDescription"
      />
    </div>
  </aside>
</template>
```
