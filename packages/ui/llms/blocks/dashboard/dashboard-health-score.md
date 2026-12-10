# DashboardHealthScore (`dashboard/dashboard-health-score`)

> A health score dashboard: how well something performs for the people who use it, read as one score out of 100 and its bands. A page heading with the period Select sits over the overall score, a ChartCard with the figure, its band Tag (Good at 80 or more, Fair from 50 to 79, Poor under 50), the top cause of poor samples and a Line Chart of the score per hour. Two ChartCards rank the score per application and per location in a BarList, lowest first, each row naming its top cause. An hourly score card gives every application a Tracker strip, one block per hour colored by band, with its current band Tag at the end of the row. Under the grid, a Card lists the open incidents as Item rows: what is affected, the cause, how many devices and what share of samples, when it opened, and its band. Built from `BarList`, `Card`, `Chart`, `ChartCard`, `EmptyState`, `Hint`, `Item`, `PageHeader`, `Select`, `Skeleton`, `StatTile`, `Tag`, `Tracker` and `Alert`. The RealUser variant shows the real-user web vitals behind such a score: median page load time, largest contentful paint, interaction to next paint and sessions, the two Core Web Vitals rated Good, Needs improvement or Poor, with a trend tile per vital. A page body: render it in the default slot of ConsoleLayout, which owns the rail, the header and the main.

- Surface: app
- Source: `blocks/dashboard/dashboard-health-score/dashboard-health-score.vue` in `@aziontech/ui`
- MCP: `get_block("dashboard/dashboard-health-score")`
- Components: [Alert](../../components/alert.md), [BarList](../../components/bar-list.md), [Card](../../components/card.md), [Chart](../../components/chart.md), [ChartCard](../../components/chart-card.md), [EmptyState](../../components/empty-state.md), [Hint](../../components/hint.md), [Item](../../components/item.md), [PageHeader](../../components/page-header.md), [Select](../../components/select.md), [Skeleton](../../components/skeleton.md), [StatTile](../../components/stat-tile.md), [Tag](../../components/tag.md), [Tracker](../../components/tracker.md), `use-locale`
- Skills: `azion-ui-data-viz`, `azion-ui-states`

## Asked as

health score; health dashboard; performance score; web vitals; score bands; quality score; pontuação de saúde; painel de saúde; nota de desempenho; real user monitoring; rum; core web vitals; page load time; monitoramento de usuário real; banded score

The page that answers "how well does this work for the people who use it, and where is it worst?".
Experience is reduced to one score out of 100 with three bands (Good at 80 or more, Fair from 50 to 79,
Poor under 50). The page shows the overall score and its trend, ranks applications and locations
lowest first with the top cause of poor samples, gives each application an hour-by-hour strip, and ends
in the open incidents that need someone's attention.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`.

## When to use

- Use dashboard-health-score when many signals roll up into one banded score (including real-user web vitals).
- Many raw signals (latency, packet loss, DNS time, Wi-Fi signal) are combined into one score the
  reader can act on.
- The score has fixed bands that mean the same thing everywhere on the page.
- The reader's job is to find the worst application or place and the cause behind it.

## When not to use

- The raw metrics themselves (p50, p95, error rate) matter more than a score: use
  `dashboard/dashboard-service-monitoring`.
- A pass or fail verdict per item: use `dashboard/dashboard-scan-results`.
- Alerts triaged by severity: use `dashboard/dashboard-alerts`.

## Building blocks

### A. Page heading — `PageHeader` (required)

Title `Experience score` with one sentence on what it measures. Actions hold the period.

### B. Period — `Select` (required)

The header `Select` is `variant="ghost"`: no border until hover, so it shares the header row with the outlined buttons beside it; a header never holds a field outline.

`Last hour`, `Last 24 hours`, `Last 7 days`, labelled `Period`. Empty states name the period back to
the reader.

### C. Cards — `ChartCard` (required)

`Overall score` spans the grid; `Score per application` and `Score per location` share a row;
`Hourly score` follows.

### D. Definitions — `Hint` (required)

The overall score's `Hint` states the bands:
`Average of every sample in the period, out of 100. Good is 80 or more, fair 50 to 79, poor under 50.`

### E. Overall figure — `Skeleton` (required)

The overall score is the card's own figure, unboxed: the number in `text-heading-lg` with a muted
`/ 100`, no second label (the card title already says `Overall score`) and no delta, with the top
cause of poor samples under it. A `Skeleton` takes its place while loading, and a dash prints when
the period has no score. A bordered `StatTile` inside the card would box the figure twice.

### F. Band — `Tag` (required)

The band word (`Good`, `Fair`, `Poor`) with its status severity, beside the overall score, at the end
of every hourly row and on each incident. The band is always written; color reinforces it.

### G. Loading placeholders — `Skeleton` (required)

Holds the hourly row labels, band tags and incident rows while the period loads.

### H. Score per hour — `Chart` (required)

A line of the overall score per hour beside the figure and the top cause of poor samples.

### I. Rankings — `BarList` (required)

Score per application and per location, sorted lowest first, because the reader looks for the worst.
Each row names its top cause (`Video calls · packet loss`).

### J. Hourly strips — `Tracker` (required)

One strip per application, one block per hour colored by band, with an `aria-label`
(`Video calls, score per hour`) and a label on each block (`08:00 · 35 · Poor`). Under the strips,
the first and last hour mark the time axis. The band at the end of each row comes from the same
thresholds as the score per application (`Video calls` at 48 is `Poor`), never from a separate field.

### K. Empty regions — `EmptyState` (required)

Every region names the period and what fills it: `No samples in the last 24 hours` /
`Scores appear once devices report their first samples. Select a longer period.`

### L. Open incidents — `Card` (required)

A card titled `Open incidents` under the grid.

### M. Incident rows — `Item` (required)

One `Item` per incident, with `href` to the incident's page (`/incidents/incident-03`) so the whole row
is a link: what is affected, the cause, how many devices and what share of samples, when it opened,
and its band.

### N. Real-user monitoring — `PageHeader`, `Select`, `StatTile`, `Hint` (optional)

Variant RealUser only: the timings measured in the reader's browsers that such a score is built
from. Title `Real-user monitoring`, and a medium Period `Select` (`Last hour`, `Last 24 hours`,
`Last 7 days`, `Last 30 days`) in the `PageHeader` actions drives every figure. Four vitals
`StatTile`s (`variant="sans"`) lead: `Page load time`, `Largest contentful paint`, `Interaction to next paint`
(the Core Web Vital that replaced First input delay in 2024), `Sessions`, each a median value beside
its unit (`s`, `ms`, `K`) with no delta, and a `Hint` in the aside that defines the timing and its
thresholds. The two Core Web Vitals carry their rating as a small `Tag` in the aside: `Good` (success),
`Needs improvement` (warning) or `Poor` (danger), at 2.5 s and 4 s for Largest contentful paint and
200 ms and 500 ms for Interaction to next paint. Under them, a two-column grid of trend `StatTile`s, one per vital,
each with the latest value, its unit, a sparkline of the period and the period name in the aside.
A timing has no "previous period" the reader acts on here, so these tiles carry no delta and no
`inverse`.

### O. Load failure — `Alert` (required)

When `error` is set, one danger `Alert` under the page heading says `Couldn't load <page>.` followed by the message, with Retry, which emits `retry`. Every region keeps its header and shows a quiet gray band in place of its content, with no words: the one page alert carries the message (OD-1129-10), and each tile shows a dash over a neutral `Couldn't load` band, so one failed request reads as one problem instead of a wall of red banners.

## Data

The block takes its records through props and emits every action; it fetches nothing. `HealthScoreOverall`, `HealthScoreHourlyRow`, `HealthScoreIncident`, `HealthScoreBand`, `HealthScorePeriod` and `HealthScoreDashboardProps` are exported from `dashboard-health-score.vue`, and `sample.ts` holds the sample score, rankings, hourly rows and incidents the block renders when a data prop is left out (and never while `loading` or `error` is set). The RealUser variant is a separate page and keeps its own sample figures.

| Prop / model     | Type                         | What it does                                                                                                                    |
| ---------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `overall`        | `HealthScoreOverall`         | The score, its band, the top cause and the score line with its labels. `score: null` shows a dash, no band.                     |
| `applications`   | `BarListItem[]`              | Score per application, lowest first; the cause goes in the name (`Video calls · packet loss`).                                  |
| `locations`      | `BarListItem[]`              | Score per location, the same shape.                                                                                             |
| `hourly`         | `HealthScoreHourlyRow[]`     | One tracker row per application with one block per hour.                                                                        |
| `incidents`      | `HealthScoreIncident[]`      | The incidents still open, each linking to `/incidents/<id>`. Pass `[]` for `No open incidents`.                                 |
| `loading`        | `boolean`                    | The period is loading: every region shows its Skeleton.                                                                         |
| `error`          | `string`                     | Why the period could not load; one danger `Alert` under the heading shows it with Retry, and the regions show a quiet gray band |
| `v-model:period` | `HealthScorePeriod`          | The period every region reads and the empty states name; refetch when it changes. Defaults to `Last 24 hours`.                  |
| `labels`         | `HealthScoreDashboardLabels` | Copy that replaces the English defaults, key by key.                                                                            |

| Event   | Payload   | When                             |
| ------- | --------- | -------------------------------- |
| `retry` | `(event)` | Retry in the page's error alert. |

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import DashboardHealthScore, { type HealthScorePeriod } from './dashboard-health-score.vue'

  const period = ref<HealthScorePeriod>('Last 24 hours')
  const { data, pending, error, refresh } = useExperienceScore(period)
</script>

<template>
  <DashboardHealthScore
    v-model:period="period"
    :overall="data?.overall"
    :applications="data?.applications ?? []"
    :locations="data?.locations ?? []"
    :hourly="data?.hourly ?? []"
    :incidents="data?.incidents ?? []"
    :loading="pending"
    :error="error ? 'Check your connection and retry.' : ''"
    @retry="refresh"
  />
</template>
```

Then delete `sample.ts` and its import.

## Do

- Use the same three bands, with the same thresholds and words, in every region.
- Sort rankings lowest first.
- Name the top cause next to every poor score, so the reader knows what to fix.
- State the band thresholds in the overall `Hint`.

## Don't

- Don't show a score without its band word.
- Don't use the status colors for anything other than the bands on this page.
- Don't average away the worst hour; the hourly strip exists to show it.
- Don't sort rankings best first.

## Copy

- **Translate or reword through `labels`:** every string lives in `health-score-copy.ts`; pass `labels` with any key (`{ overallScore: 'Pontuação geral' }`) to replace it.
- **Title:** `Experience score`.
- **Band words:** one word each. `Good`, `Fair`, `Poor`.
- **Cause:** subject, a middle dot, the cause in lowercase. `CRM · slow DNS lookups`.
- **RealUser:** title `Real-user monitoring`, description `Real-user timings collected in the browser, for the selected period.`; tile labels are the timing in sentence case (`Interaction to next paint`); the aside of a trend tile is the period name (`Last 24 hours`).
- **Empty state:** name the period. `No open incidents in the last 24 hours` / `An incident opens when an application or a location stays poor for several samples in a row.`

## Accessibility

- Each `Tracker` has an `aria-label` naming its application, and each block a label with time, score and band.
- Bands are always words; the strip is never color alone.
- Rankings carry an `aria-label` (`Score per application`, `Score per location`).
- Loading regions set `aria-busy="true"`.
- Scores use `tabular-nums`.

## States

- Default: the scored period.
- Loading: `loading`; the chart, rankings and trackers render their own `Skeleton`; incidents hold Skeleton rows.
- Empty: a period with no samples (`overall.score: null`, every list `[]`); the score shows a dash with no band, and every region keeps its box with an empty state that names the period and says what fills it.
- RealUser: the real-user monitoring page; the vitals and the trend tiles follow the Period select.
- Error: `error` is set; one danger `Alert` under the heading names what did not load, carries the message and offers Retry; tiles show a dash over a quiet band and every region keeps its header over a quiet gray band

## Related

- `dashboard/dashboard-service-monitoring` — the raw latency and error metrics.
- `dashboard/dashboard-alerts` — when incidents are triaged as alerts by severity.
- `Tracker` — hour-by-hour status strips.

## Variants

- `Default` — primary (the code below)
- `Loading` — While the period loads, the chart, the rankings and the trackers render their own Skeleton and the incidents hold Skeleton rows, so the page does not reflow when data arrives.
- `Empty` — A period with no samples. The score shows a dash with no band, and every region keeps its box with an empty state that names the period and says what fills it.
- `Error` — The request for the period failed: one danger `Alert` under the page heading names what did not load and offers Retry; the tiles read as dashes over a quiet band and every card keeps its header over a quiet gray band with no words.
- `RealUser` — Real-user monitoring: a Period Select in the header drives four vitals StatTiles (page load time, largest contentful paint, interaction to next paint, sessions) that read a median value beside its unit with no delta and a Hint on the label, over a two-column grid of trend StatTiles with the latest value, a sparkline of the period and the period name in the aside.

Each variant is the same screen in another state: `get_block("dashboard/dashboard-health-score", { variant })`, or the file under `blocks/dashboard/dashboard-health-score/variants/`.

## Code (`Default`)

```vue
<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import BarList, { type BarListItem } from '@aziontech/ui/bar-list'
  import Chart, { type ChartSeries } from '@aziontech/ui/chart'
  import ChartCard from '@aziontech/ui/chart-card'
  import Hint from '@aziontech/ui/hint'
  import PageHeader from '@aziontech/ui/page-header'
  import Select from '@aziontech/ui/select'
  import Skeleton from '@aziontech/ui/skeleton'
  import Tag, { type TagSeverity } from '@aziontech/ui/tag'
  import type { TrackerItem } from '@aziontech/ui/tracker'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { computed, ref } from 'vue'

  import { HEALTH_SCORE_COPY, type HealthScoreCopy } from './health-score-copy'
  import HourlyScoreCard from './parts/hourly-score-card.vue'
  import OpenIncidentsCard from './parts/open-incidents-card.vue'
  import {
    sampleApplications,
    sampleHourly,
    sampleIncidents,
    sampleLocations,
    sampleOverall
  } from './sample'

  /** The period every region reads. */
  export type HealthScorePeriod = 'Last hour' | 'Last 24 hours' | 'Last 7 days'

  /** A score band in words with its color. */
  export interface HealthScoreBand {
    /** Good, Fair or Poor. */
    label: string
    /** The band color. */
    severity: TagSeverity
  }

  /** The overall score of the period. */
  export interface HealthScoreOverall {
    /** Average score out of 100; null when the period has no samples. */
    score: number | null
    /** The band of the score; null when the period has no samples. */
    band: HealthScoreBand | null
    /** The cause of most poor samples, lowercase; empty hides the line. */
    cause: string
    /** One label per point of the chart. */
    labels: string[]
    /** The score line over the period. */
    series: ChartSeries[]
  }

  /** One application row of the Hourly score tracker. */
  export interface HealthScoreHourlyRow {
    /** Stable key. */
    id: string
    /** Application name. */
    name: string
    /** The band of the application over the period. */
    band: HealthScoreBand
    /** One block per hour, colored by its band. */
    blocks: TrackerItem[]
  }

  /** One open incident. */
  export interface HealthScoreIncident {
    /** Stable key, used in the incident link. */
    id: string
    /** The application or location affected. */
    name: string
    /** Application or Location. */
    scope: string
    /** Icon class of the scope. */
    icon: string
    /** Devices affected. */
    devices: number
    /** Share of the samples affected, in percent. */
    share: number
    /** What causes the poor samples. */
    cause: string
    /** When it opened, as an ISO date. */
    opened: string
    /** When it opened, as shown. */
    openedLabel: string
    /** The band of the affected samples. */
    band: HealthScoreBand
  }

  /** Copy that replaces the English defaults, key by key. */
  export type HealthScoreDashboardLabels = Partial<HealthScoreCopy>

  export interface HealthScoreDashboardProps {
    /** The overall score and its line. Left out, the sample renders. */
    overall?: HealthScoreOverall
    /** Score per application, with its top cause in the name. Left out, the sample renders. */
    applications?: BarListItem[]
    /** Score per location, with its top cause in the name. Left out, the sample renders. */
    locations?: BarListItem[]
    /** One tracker row per application. Left out, the sample renders. */
    hourly?: HealthScoreHourlyRow[]
    /** The incidents still open; pass an empty list when none is. Left out, the sample renders. */
    incidents?: HealthScoreIncident[]
    /** The period is loading. */
    loading?: boolean
    /** Why the period could not load, shown after what did not load in each danger alert. */
    error?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: HealthScoreDashboardLabels
  }

  const props = withDefaults(defineProps<HealthScoreDashboardProps>(), {
    overall: undefined,
    applications: undefined,
    locations: undefined,
    hourly: undefined,
    incidents: undefined,
    loading: false,
    error: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    retry: [event: MouseEvent]
  }>()

  const period = defineModel<HealthScorePeriod>('period', { default: 'Last 24 hours' })

  const blocked = computed(() => props.loading || props.error !== '')
  const noScore: HealthScoreOverall = { score: null, band: null, cause: '', labels: [], series: [] }
  const overall = computed(() => props.overall ?? (blocked.value ? noScore : sampleOverall))
  const applications = computed(
    () => props.applications ?? (blocked.value ? [] : sampleApplications)
  )
  const locations = computed(() => props.locations ?? (blocked.value ? [] : sampleLocations))
  const hourly = computed(() => props.hourly ?? (blocked.value ? [] : sampleHourly))
  const incidents = computed(() => props.incidents ?? (blocked.value ? [] : sampleIncidents))

  const activeIndex = ref<number | null>(null)

  const copy = computed<HealthScoreCopy>(() => ({ ...HEALTH_SCORE_COPY, ...props.labels }))

  const periodKeys: { value: HealthScorePeriod; key: 'lastHour' | 'last24Hours' | 'last7Days' }[] =
    [
      { value: 'Last hour', key: 'lastHour' },
      { value: 'Last 24 hours', key: 'last24Hours' },
      { value: 'Last 7 days', key: 'last7Days' }
    ]

  const periods = computed(() =>
    periodKeys.map(({ value, key }) => ({
      value,
      label: copy.value[key],
      phrase: copy.value[`${key}Phrase`]
    }))
  )

  const phrase = computed(
    () => periods.value.find((option) => option.value === period.value)?.phrase ?? ''
  )

  const { formatNumber } = useLocale()
  const fixed = (value: number, digits: number) =>
    formatNumber(value, { minimumFractionDigits: digits, maximumFractionDigits: digits })
  const formatScore = (value: number) => fixed(value, 0)
</script>

<template>
  <div class="layout-boundary">
    <div class="layout-column flex flex-col gap-(--layout-group-gap)">
      <PageHeader
        :title="copy.title"
        :description="copy.description"
      >
        <template #actions>
          <div class="shrink-0">
            <Select
              variant="ghost"
              v-model="period"
              size="medium"
            >
              <Select.Trigger :aria-label="copy.period" />
              <Select.Content>
                <Select.Item
                  v-for="option in periods"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </Select.Item>
              </Select.Content>
            </Select>
          </div>
        </template>
      </PageHeader>
      <Alert
        v-if="error"
        severity="danger"
        :label="copy.loadError(error)"
        :action-label="copy.retry"
        data-testid="dashboard-health-score__error"
        @action="(event: MouseEvent) => emit('retry', event)"
      />

      <div
        class="grid grid-cols-1 gap-(--spacing-md) [--chart-grid-columns:1] lg:grid-cols-12 lg:[--chart-grid-columns:12]"
      >
        <ChartCard :span="12">
          <ChartCard.Header>
            <span class="inline-flex min-w-0 items-center gap-(--spacing-2xs)">
              <ChartCard.Title>{{ copy.overallScore }}</ChartCard.Title>
              <Hint :content="copy.overallScoreHint" />
            </span>
            <ChartCard.Action>
              <Tag
                v-if="overall.band && !loading"
                :label="overall.band.label"
                :severity="overall.band.severity"
                size="small"
              />
            </ChartCard.Action>
          </ChartCard.Header>
          <ChartCard.Content>
            <div
              v-if="error"
              data-slot="unavailable-band"
              aria-hidden="true"
              class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
            />
            <div
              v-else
              class="grid grid-cols-1 items-center gap-(--spacing-lg) md:grid-cols-[minmax(0,12rem)_1fr]"
            >
              <div class="flex min-w-0 flex-col gap-(--spacing-xs)">
                <Skeleton
                  v-if="loading"
                  width="60%"
                  height="2rem"
                />
                <p
                  v-else
                  class="flex items-baseline gap-(--spacing-2xs) tabular-nums"
                  dir="ltr"
                  data-testid="dashboard-health-score__score"
                >
                  <template v-if="overall.score === null">
                    <span
                      aria-hidden="true"
                      class="text-heading-lg text-(--text-muted)"
                      >–</span
                    >
                    <span class="sr-only">{{ copy.noScore }}</span>
                  </template>
                  <template v-else>
                    <span class="text-heading-lg text-(--text-default)">{{
                      formatScore(overall.score)
                    }}</span>
                    <span class="text-body-md text-(--text-muted)">/ 100</span>
                  </template>
                </p>
                <p
                  v-if="overall.cause && !loading"
                  class="text-pretty text-body-sm text-(--text-muted)"
                >
                  {{ copy.topCause(overall.cause) }}
                </p>
              </div>
              <Chart
                v-model:active-index="activeIndex"
                :series="overall.series"
                :labels="overall.labels"
                :min="0"
                :max="100"
                :format-value="formatScore"
                :height="200"
                :empty-title="copy.noSamples(phrase)"
                :empty-description="copy.noSamplesDescription"
                :loading="loading"
              >
                <Chart.Grid />
                <Chart.Axis type="y" />
                <Chart.Axis
                  type="x"
                  :ticks="6"
                />
                <Chart.Line curve="monotone" />
                <Chart.Crosshair />
                <Chart.Tooltip />
              </Chart>
            </div>
          </ChartCard.Content>
        </ChartCard>

        <ChartCard :span="6">
          <ChartCard.Header>
            <span class="inline-flex min-w-0 items-center gap-(--spacing-2xs)">
              <ChartCard.Title>{{ copy.scorePerApplication }}</ChartCard.Title>
              <Hint :content="copy.lowestFirstHint" />
            </span>
          </ChartCard.Header>
          <ChartCard.Content>
            <div
              v-if="error"
              data-slot="unavailable-band"
              aria-hidden="true"
              class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
            />
            <BarList
              v-else
              :items="applications"
              sort="ascending"
              :format-value="formatScore"
              :empty-title="copy.noApplicationSamples(phrase)"
              :loading="loading"
              :aria-label="copy.scorePerApplication"
            />
          </ChartCard.Content>
        </ChartCard>

        <ChartCard :span="6">
          <ChartCard.Header>
            <span class="inline-flex min-w-0 items-center gap-(--spacing-2xs)">
              <ChartCard.Title>{{ copy.scorePerLocation }}</ChartCard.Title>
              <Hint :content="copy.lowestFirstHint" />
            </span>
          </ChartCard.Header>
          <ChartCard.Content>
            <div
              v-if="error"
              data-slot="unavailable-band"
              aria-hidden="true"
              class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
            />
            <BarList
              v-else
              :items="locations"
              sort="ascending"
              :color="2"
              :format-value="formatScore"
              :empty-title="copy.noLocationSamples(phrase)"
              :loading="loading"
              :aria-label="copy.scorePerLocation"
            />
          </ChartCard.Content>
        </ChartCard>

        <HourlyScoreCard
          :hourly="hourly"
          :loading="loading"
          :error="error"
          :phrase="phrase"
          :labels="labels"
        />
      </div>

      <OpenIncidentsCard
        :incidents="incidents"
        :loading="loading"
        :error="error"
        :phrase="phrase"
        :labels="labels"
      />
    </div>
  </div>
</template>
```

## `sample.ts`

```ts
import type { BarListItem } from '@aziontech/ui/bar-list'

import type {
  HealthScoreHourlyRow,
  HealthScoreIncident,
  HealthScoreOverall
} from './dashboard-health-score.vue'

const hours: string[] = [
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
  '11:00',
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
  '23:00'
]

export const sampleOverall: HealthScoreOverall = {
  score: 79,
  band: {
    label: 'Fair',
    severity: 'warning'
  },
  cause: 'packet loss',
  labels: hours,
  series: [
    {
      id: 'score',
      name: 'Score',
      values: [
        84, 85, 86, 86, 85, 84, 82, 79, 74, 71, 73, 76, 78, 77, 75, 72, 70, 74, 78, 81, 83, 84, 85,
        84
      ]
    }
  ]
}

export const sampleApplications: BarListItem[] = [
  {
    id: 'video-calls',
    name: 'Video calls · packet loss',
    value: 48
  },
  {
    id: 'file-storage',
    name: 'File storage · slow server response',
    value: 64
  },
  {
    id: 'crm',
    name: 'CRM · slow DNS lookups',
    value: 73
  },
  {
    id: 'mail',
    name: 'Mail · Wi-Fi signal',
    value: 83
  },
  {
    id: 'chat',
    name: 'Chat · Wi-Fi signal',
    value: 89
  },
  {
    id: 'docs',
    name: 'Docs · high latency',
    value: 93
  }
]

export const sampleLocations: BarListItem[] = [
  {
    id: 'travel',
    name: 'Travel · high latency',
    value: 58
  },
  {
    id: 'home',
    name: 'Home · Wi-Fi signal',
    value: 71
  },
  {
    id: 'south-branch',
    name: 'South branch · packet loss',
    value: 76
  },
  {
    id: 'north-branch',
    name: 'North branch · slow DNS lookups',
    value: 84
  },
  {
    id: 'main-office',
    name: 'Main office · slow server response',
    value: 89
  }
]

const bandFor = (score: number): HealthScoreHourlyRow['band'] => {
  if (score >= 80) return { label: 'Good', severity: 'success' }
  if (score >= 50) return { label: 'Fair', severity: 'warning' }
  return { label: 'Poor', severity: 'danger' }
}

const scoreOf = (id: string): number =>
  sampleApplications.find((application) => application.id === id)?.value ?? 0

export const sampleHourly: HealthScoreHourlyRow[] = [
  {
    id: 'video-calls',
    name: 'Video calls',
    band: bandFor(scoreOf('video-calls')),
    blocks: [
      {
        id: 'video-calls-00:00',
        severity: 'warning',
        label: '00:00 · 62 · Fair'
      },
      {
        id: 'video-calls-01:00',
        severity: 'warning',
        label: '01:00 · 57 · Fair'
      },
      {
        id: 'video-calls-02:00',
        severity: 'warning',
        label: '02:00 · 54 · Fair'
      },
      {
        id: 'video-calls-03:00',
        severity: 'warning',
        label: '03:00 · 60 · Fair'
      },
      {
        id: 'video-calls-04:00',
        severity: 'warning',
        label: '04:00 · 61 · Fair'
      },
      {
        id: 'video-calls-05:00',
        severity: 'warning',
        label: '05:00 · 55 · Fair'
      },
      {
        id: 'video-calls-06:00',
        severity: 'warning',
        label: '06:00 · 56 · Fair'
      },
      {
        id: 'video-calls-07:00',
        severity: 'warning',
        label: '07:00 · 62 · Fair'
      },
      {
        id: 'video-calls-08:00',
        severity: 'danger',
        label: '08:00 · 35 · Poor'
      },
      {
        id: 'video-calls-09:00',
        severity: 'danger',
        label: '09:00 · 30 · Poor'
      },
      {
        id: 'video-calls-10:00',
        severity: 'danger',
        label: '10:00 · 34 · Poor'
      },
      {
        id: 'video-calls-11:00',
        severity: 'danger',
        label: '11:00 · 38 · Poor'
      },
      {
        id: 'video-calls-12:00',
        severity: 'danger',
        label: '12:00 · 33 · Poor'
      },
      {
        id: 'video-calls-13:00',
        severity: 'danger',
        label: '13:00 · 30 · Poor'
      },
      {
        id: 'video-calls-14:00',
        severity: 'danger',
        label: '14:00 · 36 · Poor'
      },
      {
        id: 'video-calls-15:00',
        severity: 'danger',
        label: '15:00 · 37 · Poor'
      },
      {
        id: 'video-calls-16:00',
        severity: 'danger',
        label: '16:00 · 32 · Poor'
      },
      {
        id: 'video-calls-17:00',
        severity: 'danger',
        label: '17:00 · 31 · Poor'
      },
      {
        id: 'video-calls-18:00',
        severity: 'warning',
        label: '18:00 · 61 · Fair'
      },
      {
        id: 'video-calls-19:00',
        severity: 'warning',
        label: '19:00 · 60 · Fair'
      },
      {
        id: 'video-calls-20:00',
        severity: 'warning',
        label: '20:00 · 54 · Fair'
      },
      {
        id: 'video-calls-21:00',
        severity: 'warning',
        label: '21:00 · 57 · Fair'
      },
      {
        id: 'video-calls-22:00',
        severity: 'warning',
        label: '22:00 · 62 · Fair'
      },
      {
        id: 'video-calls-23:00',
        severity: 'warning',
        label: '23:00 · 58 · Fair'
      }
    ]
  },
  {
    id: 'file-storage',
    name: 'File storage',
    band: bandFor(scoreOf('file-storage')),
    blocks: [
      {
        id: 'file-storage-00:00',
        severity: 'warning',
        label: '00:00 · 72 · Fair'
      },
      {
        id: 'file-storage-01:00',
        severity: 'warning',
        label: '01:00 · 68 · Fair'
      },
      {
        id: 'file-storage-02:00',
        severity: 'warning',
        label: '02:00 · 73 · Fair'
      },
      {
        id: 'file-storage-03:00',
        severity: 'warning',
        label: '03:00 · 76 · Fair'
      },
      {
        id: 'file-storage-04:00',
        severity: 'warning',
        label: '04:00 · 70 · Fair'
      },
      {
        id: 'file-storage-05:00',
        severity: 'warning',
        label: '05:00 · 69 · Fair'
      },
      {
        id: 'file-storage-06:00',
        severity: 'warning',
        label: '06:00 · 75 · Fair'
      },
      {
        id: 'file-storage-07:00',
        severity: 'warning',
        label: '07:00 · 74 · Fair'
      },
      {
        id: 'file-storage-08:00',
        severity: 'danger',
        label: '08:00 · 49 · Poor'
      },
      {
        id: 'file-storage-09:00',
        severity: 'warning',
        label: '09:00 · 51 · Fair'
      },
      {
        id: 'file-storage-10:00',
        severity: 'warning',
        label: '10:00 · 56 · Fair'
      },
      {
        id: 'file-storage-11:00',
        severity: 'warning',
        label: '11:00 · 52 · Fair'
      },
      {
        id: 'file-storage-12:00',
        severity: 'danger',
        label: '12:00 · 48 · Poor'
      },
      {
        id: 'file-storage-13:00',
        severity: 'warning',
        label: '13:00 · 53 · Fair'
      },
      {
        id: 'file-storage-14:00',
        severity: 'warning',
        label: '14:00 · 56 · Fair'
      },
      {
        id: 'file-storage-15:00',
        severity: 'warning',
        label: '15:00 · 50 · Fair'
      },
      {
        id: 'file-storage-16:00',
        severity: 'danger',
        label: '16:00 · 49 · Poor'
      },
      {
        id: 'file-storage-17:00',
        severity: 'warning',
        label: '17:00 · 54 · Fair'
      },
      {
        id: 'file-storage-18:00',
        severity: 'warning',
        label: '18:00 · 75 · Fair'
      },
      {
        id: 'file-storage-19:00',
        severity: 'warning',
        label: '19:00 · 69 · Fair'
      },
      {
        id: 'file-storage-20:00',
        severity: 'warning',
        label: '20:00 · 70 · Fair'
      },
      {
        id: 'file-storage-21:00',
        severity: 'warning',
        label: '21:00 · 76 · Fair'
      },
      {
        id: 'file-storage-22:00',
        severity: 'warning',
        label: '22:00 · 73 · Fair'
      },
      {
        id: 'file-storage-23:00',
        severity: 'warning',
        label: '23:00 · 68 · Fair'
      }
    ]
  },
  {
    id: 'crm',
    name: 'CRM',
    band: bandFor(scoreOf('crm')),
    blocks: [
      {
        id: 'crm-00:00',
        severity: 'warning',
        label: '00:00 · 76 · Fair'
      },
      {
        id: 'crm-01:00',
        severity: 'success',
        label: '01:00 · 81 · Good'
      },
      {
        id: 'crm-02:00',
        severity: 'success',
        label: '02:00 · 84 · Good'
      },
      {
        id: 'crm-03:00',
        severity: 'warning',
        label: '03:00 · 78 · Fair'
      },
      {
        id: 'crm-04:00',
        severity: 'warning',
        label: '04:00 · 77 · Fair'
      },
      {
        id: 'crm-05:00',
        severity: 'success',
        label: '05:00 · 83 · Good'
      },
      {
        id: 'crm-06:00',
        severity: 'success',
        label: '06:00 · 82 · Good'
      },
      {
        id: 'crm-07:00',
        severity: 'warning',
        label: '07:00 · 76 · Fair'
      },
      {
        id: 'crm-08:00',
        severity: 'warning',
        label: '08:00 · 63 · Fair'
      },
      {
        id: 'crm-09:00',
        severity: 'warning',
        label: '09:00 · 68 · Fair'
      },
      {
        id: 'crm-10:00',
        severity: 'warning',
        label: '10:00 · 64 · Fair'
      },
      {
        id: 'crm-11:00',
        severity: 'warning',
        label: '11:00 · 60 · Fair'
      },
      {
        id: 'crm-12:00',
        severity: 'warning',
        label: '12:00 · 65 · Fair'
      },
      {
        id: 'crm-13:00',
        severity: 'warning',
        label: '13:00 · 68 · Fair'
      },
      {
        id: 'crm-14:00',
        severity: 'warning',
        label: '14:00 · 62 · Fair'
      },
      {
        id: 'crm-15:00',
        severity: 'warning',
        label: '15:00 · 61 · Fair'
      },
      {
        id: 'crm-16:00',
        severity: 'warning',
        label: '16:00 · 66 · Fair'
      },
      {
        id: 'crm-17:00',
        severity: 'warning',
        label: '17:00 · 67 · Fair'
      },
      {
        id: 'crm-18:00',
        severity: 'warning',
        label: '18:00 · 77 · Fair'
      },
      {
        id: 'crm-19:00',
        severity: 'warning',
        label: '19:00 · 78 · Fair'
      },
      {
        id: 'crm-20:00',
        severity: 'success',
        label: '20:00 · 84 · Good'
      },
      {
        id: 'crm-21:00',
        severity: 'success',
        label: '21:00 · 81 · Good'
      },
      {
        id: 'crm-22:00',
        severity: 'warning',
        label: '22:00 · 76 · Fair'
      },
      {
        id: 'crm-23:00',
        severity: 'success',
        label: '23:00 · 80 · Good'
      }
    ]
  },
  {
    id: 'mail',
    name: 'Mail',
    band: bandFor(scoreOf('mail')),
    blocks: [
      {
        id: 'mail-00:00',
        severity: 'success',
        label: '00:00 · 93 · Good'
      },
      {
        id: 'mail-01:00',
        severity: 'success',
        label: '01:00 · 89 · Good'
      },
      {
        id: 'mail-02:00',
        severity: 'success',
        label: '02:00 · 85 · Good'
      },
      {
        id: 'mail-03:00',
        severity: 'success',
        label: '03:00 · 90 · Good'
      },
      {
        id: 'mail-04:00',
        severity: 'success',
        label: '04:00 · 93 · Good'
      },
      {
        id: 'mail-05:00',
        severity: 'success',
        label: '05:00 · 87 · Good'
      },
      {
        id: 'mail-06:00',
        severity: 'success',
        label: '06:00 · 86 · Good'
      },
      {
        id: 'mail-07:00',
        severity: 'success',
        label: '07:00 · 91 · Good'
      },
      {
        id: 'mail-08:00',
        severity: 'warning',
        label: '08:00 · 78 · Fair'
      },
      {
        id: 'mail-09:00',
        severity: 'warning',
        label: '09:00 · 72 · Fair'
      },
      {
        id: 'mail-10:00',
        severity: 'warning',
        label: '10:00 · 73 · Fair'
      },
      {
        id: 'mail-11:00',
        severity: 'warning',
        label: '11:00 · 79 · Fair'
      },
      {
        id: 'mail-12:00',
        severity: 'warning',
        label: '12:00 · 76 · Fair'
      },
      {
        id: 'mail-13:00',
        severity: 'warning',
        label: '13:00 · 71 · Fair'
      },
      {
        id: 'mail-14:00',
        severity: 'warning',
        label: '14:00 · 75 · Fair'
      },
      {
        id: 'mail-15:00',
        severity: 'warning',
        label: '15:00 · 79 · Fair'
      },
      {
        id: 'mail-16:00',
        severity: 'warning',
        label: '16:00 · 74 · Fair'
      },
      {
        id: 'mail-17:00',
        severity: 'warning',
        label: '17:00 · 71 · Fair'
      },
      {
        id: 'mail-18:00',
        severity: 'success',
        label: '18:00 · 91 · Good'
      },
      {
        id: 'mail-19:00',
        severity: 'success',
        label: '19:00 · 92 · Good'
      },
      {
        id: 'mail-20:00',
        severity: 'success',
        label: '20:00 · 86 · Good'
      },
      {
        id: 'mail-21:00',
        severity: 'success',
        label: '21:00 · 86 · Good'
      },
      {
        id: 'mail-22:00',
        severity: 'success',
        label: '22:00 · 92 · Good'
      },
      {
        id: 'mail-23:00',
        severity: 'success',
        label: '23:00 · 91 · Good'
      }
    ]
  },
  {
    id: 'chat',
    name: 'Chat',
    band: bandFor(scoreOf('chat')),
    blocks: [
      {
        id: 'chat-00:00',
        severity: 'success',
        label: '00:00 · 94 · Good'
      },
      {
        id: 'chat-01:00',
        severity: 'success',
        label: '01:00 · 98 · Good'
      },
      {
        id: 'chat-02:00',
        severity: 'success',
        label: '02:00 · 93 · Good'
      },
      {
        id: 'chat-03:00',
        severity: 'success',
        label: '03:00 · 90 · Good'
      },
      {
        id: 'chat-04:00',
        severity: 'success',
        label: '04:00 · 96 · Good'
      },
      {
        id: 'chat-05:00',
        severity: 'success',
        label: '05:00 · 97 · Good'
      },
      {
        id: 'chat-06:00',
        severity: 'success',
        label: '06:00 · 91 · Good'
      },
      {
        id: 'chat-07:00',
        severity: 'success',
        label: '07:00 · 92 · Good'
      },
      {
        id: 'chat-08:00',
        severity: 'success',
        label: '08:00 · 86 · Good'
      },
      {
        id: 'chat-09:00',
        severity: 'success',
        label: '09:00 · 83 · Good'
      },
      {
        id: 'chat-10:00',
        severity: 'warning',
        label: '10:00 · 78 · Fair'
      },
      {
        id: 'chat-11:00',
        severity: 'success',
        label: '11:00 · 82 · Good'
      },
      {
        id: 'chat-12:00',
        severity: 'success',
        label: '12:00 · 86 · Good'
      },
      {
        id: 'chat-13:00',
        severity: 'success',
        label: '13:00 · 81 · Good'
      },
      {
        id: 'chat-14:00',
        severity: 'warning',
        label: '14:00 · 78 · Fair'
      },
      {
        id: 'chat-15:00',
        severity: 'success',
        label: '15:00 · 84 · Good'
      },
      {
        id: 'chat-16:00',
        severity: 'success',
        label: '16:00 · 85 · Good'
      },
      {
        id: 'chat-17:00',
        severity: 'success',
        label: '17:00 · 80 · Good'
      },
      {
        id: 'chat-18:00',
        severity: 'success',
        label: '18:00 · 91 · Good'
      },
      {
        id: 'chat-19:00',
        severity: 'success',
        label: '19:00 · 97 · Good'
      },
      {
        id: 'chat-20:00',
        severity: 'success',
        label: '20:00 · 96 · Good'
      },
      {
        id: 'chat-21:00',
        severity: 'success',
        label: '21:00 · 90 · Good'
      },
      {
        id: 'chat-22:00',
        severity: 'success',
        label: '22:00 · 93 · Good'
      },
      {
        id: 'chat-23:00',
        severity: 'success',
        label: '23:00 · 98 · Good'
      }
    ]
  },
  {
    id: 'docs',
    name: 'Docs',
    band: bandFor(scoreOf('docs')),
    blocks: [
      {
        id: 'docs-00:00',
        severity: 'success',
        label: '00:00 · 97 · Good'
      },
      {
        id: 'docs-01:00',
        severity: 'success',
        label: '01:00 · 93 · Good'
      },
      {
        id: 'docs-02:00',
        severity: 'success',
        label: '02:00 · 98 · Good'
      },
      {
        id: 'docs-03:00',
        severity: 'success',
        label: '03:00 · 100 · Good'
      },
      {
        id: 'docs-04:00',
        severity: 'success',
        label: '04:00 · 95 · Good'
      },
      {
        id: 'docs-05:00',
        severity: 'success',
        label: '05:00 · 94 · Good'
      },
      {
        id: 'docs-06:00',
        severity: 'success',
        label: '06:00 · 99 · Good'
      },
      {
        id: 'docs-07:00',
        severity: 'success',
        label: '07:00 · 100 · Good'
      },
      {
        id: 'docs-08:00',
        severity: 'success',
        label: '08:00 · 84 · Good'
      },
      {
        id: 'docs-09:00',
        severity: 'success',
        label: '09:00 · 85 · Good'
      },
      {
        id: 'docs-10:00',
        severity: 'success',
        label: '10:00 · 91 · Good'
      },
      {
        id: 'docs-11:00',
        severity: 'success',
        label: '11:00 · 88 · Good'
      },
      {
        id: 'docs-12:00',
        severity: 'success',
        label: '12:00 · 83 · Good'
      },
      {
        id: 'docs-13:00',
        severity: 'success',
        label: '13:00 · 87 · Good'
      },
      {
        id: 'docs-14:00',
        severity: 'success',
        label: '14:00 · 91 · Good'
      },
      {
        id: 'docs-15:00',
        severity: 'success',
        label: '15:00 · 86 · Good'
      },
      {
        id: 'docs-16:00',
        severity: 'success',
        label: '16:00 · 83 · Good'
      },
      {
        id: 'docs-17:00',
        severity: 'success',
        label: '17:00 · 89 · Good'
      },
      {
        id: 'docs-18:00',
        severity: 'success',
        label: '18:00 · 100 · Good'
      },
      {
        id: 'docs-19:00',
        severity: 'success',
        label: '19:00 · 94 · Good'
      },
      {
        id: 'docs-20:00',
        severity: 'success',
        label: '20:00 · 95 · Good'
      },
      {
        id: 'docs-21:00',
        severity: 'success',
        label: '21:00 · 100 · Good'
      },
      {
        id: 'docs-22:00',
        severity: 'success',
        label: '22:00 · 99 · Good'
      },
      {
        id: 'docs-23:00',
        severity: 'success',
        label: '23:00 · 93 · Good'
      }
    ]
  }
]

export const sampleIncidents: HealthScoreIncident[] = [
  {
    id: 'incident-03',
    name: 'Video calls',
    scope: 'Application',
    icon: 'az az-layout-grid',
    devices: 34,
    share: 12,
    cause: 'Packet loss',
    opened: '2026-11-10T09:40:00Z',
    openedLabel: '09:40',
    band: {
      label: 'Poor',
      severity: 'danger'
    }
  },
  {
    id: 'incident-02',
    name: 'Travel',
    scope: 'Location',
    icon: 'az az-map-pin',
    devices: 9,
    share: 31,
    cause: 'High latency',
    opened: '2026-11-10T07:15:00Z',
    openedLabel: '07:15',
    band: {
      label: 'Fair',
      severity: 'warning'
    }
  },
  {
    id: 'incident-01',
    name: 'File storage',
    scope: 'Application',
    icon: 'az az-layout-grid',
    devices: 18,
    share: 7,
    cause: 'Slow server response',
    opened: '2026-11-10T06:02:00Z',
    openedLabel: '06:02',
    band: {
      label: 'Fair',
      severity: 'warning'
    }
  }
]

export interface RealUserVital {
  id: string
  label: string
  value: number
  unit: string
  decimals: number
  description: string
  thresholds?: [number, number]
}

export interface RealUserTrend {
  id: string
  label: string
  unit: string
  range: [number, number]
}

export const sampleVitals: RealUserVital[] = [
  {
    id: 'page-load-time',
    label: 'Page load time',
    value: 1.24,
    unit: 's',
    decimals: 2,
    description: 'Median time to load the page, as measured in the browser.'
  },
  {
    id: 'largest-contentful-paint',
    label: 'Largest contentful paint',
    value: 1.86,
    unit: 's',
    decimals: 2,
    description:
      'Median time until the largest element on the page is painted, across sessions. Good is 2.5 s or less, poor over 4 s.',
    thresholds: [2.5, 4]
  },
  {
    id: 'interaction-to-next-paint',
    label: 'Interaction to next paint',
    value: 140,
    unit: 'ms',
    decimals: 0,
    description:
      'Median time from a click, tap or key press to the next frame the page paints. Good is 200 ms or less, poor over 500 ms.',
    thresholds: [200, 500]
  },
  {
    id: 'sessions',
    label: 'Sessions',
    value: 412,
    unit: 'K',
    decimals: 0,
    description: 'Real-user sessions measured in the period.'
  }
]

export const sampleTrends: RealUserTrend[] = [
  { id: 'page-load-time', label: 'Page load time', unit: 's', range: [0.9, 2.4] },
  {
    id: 'largest-contentful-paint',
    label: 'Largest contentful paint',
    unit: 's',
    range: [1.2, 3.1]
  },
  {
    id: 'interaction-to-next-paint',
    label: 'Interaction to next paint',
    unit: 'ms',
    range: [70, 240]
  },
  { id: 'sessions', label: 'Sessions', unit: 'K', range: [8, 32] }
]

const hashSeed = (seed: string): number =>
  [...seed].reduce(
    (hash, char) => Math.imul(hash ^ char.charCodeAt(0), 0x01000193) >>> 0,
    0x811c9dc5
  )

const nextState = (state: number): number => {
  let next = state ^ (state << 13)
  next ^= next >>> 17
  next ^= next << 5
  return next >>> 0
}

export const sampleFractions = (seed: string, count: number): number[] => {
  let state = hashSeed(seed)
  return Array.from({ length: count }, () => {
    state = nextState(state)
    return (state % 1000) / 1000
  })
}
```

## `health-score-copy.ts`

```ts
export const HEALTH_SCORE_COPY = {
  title: 'Experience score',
  description:
    'How people experience each application: the overall score, the score per application and location, each hour of the period and the incidents still open.',
  period: 'Period',
  lastHour: 'Last hour',
  last24Hours: 'Last 24 hours',
  last7Days: 'Last 7 days',
  last30Days: 'Last 30 days',
  lastHourPhrase: 'the last hour',
  last24HoursPhrase: 'the last 24 hours',
  last7DaysPhrase: 'the last 7 days',
  loadError: (error: string) => `Couldn't load the experience score. ${error}`,
  retry: 'Retry',

  overallScore: 'Overall score',
  overallScoreHint:
    'Average of every sample in the period, out of 100. Good is 80 or more, fair 50 to 79, poor under 50.',
  noScore: 'No score',
  topCause: (cause: string) => `Top cause: ${cause}`,
  noSamples: (phrase: string) => `No samples in ${phrase}`,
  noSamplesDescription:
    'Scores appear once devices report their first samples. Select a longer period.',

  scorePerApplication: 'Score per application',
  scorePerLocation: 'Score per location',
  lowestFirstHint: 'Lowest first, with the cause of most poor samples.',
  noApplicationSamples: (phrase: string) => `No application samples in ${phrase}`,
  noLocationSamples: (phrase: string) => `No location samples in ${phrase}`,

  hourlyScore: 'Hourly score',
  hourlyScoreHint: 'One block per hour for each application, colored by its band.',
  scorePerHour: (name: string) => `${name}, score per hour`,
  hourlyEmptyDescription:
    'Each application gets a row once its first sample arrives. Select a longer period.',

  openIncidents: 'Open incidents',
  incidentImpact: (devices: number, share: number) => `${devices} devices, ${share}% of samples`,
  opened: 'Opened',
  noOpenIncidents: (phrase: string) => `No open incidents in ${phrase}`,
  noOpenIncidentsDescription:
    'An incident opens when an application or a location stays poor for several samples in a row.',

  realUserTitle: 'Real-user monitoring',
  realUserDescription: 'Real-user timings collected in the browser, for the selected period.',
  realUserTimings: (window: string) => `Real-user timings, ${window}`,
  ratingGood: 'Good',
  ratingNeedsImprovement: 'Needs improvement',
  ratingPoor: 'Poor',
  perHour: (label: string) => `${label} per hour`,
  hourlyMedian: (label: string) => `${label}, hourly median`,
  latestWindow: 'Last hour'
}

export type HealthScoreCopy = typeof HEALTH_SCORE_COPY
```

## `parts/hourly-score-card.vue`

```ts
<script setup lang="ts">
  import ChartCard from '@aziontech/ui/chart-card'
  import EmptyState from '@aziontech/ui/empty-state'
  import Hint from '@aziontech/ui/hint'
  import Skeleton from '@aziontech/ui/skeleton'
  import Tag from '@aziontech/ui/tag'
  import Tracker from '@aziontech/ui/tracker'
  import { computed } from 'vue'

  import type { HealthScoreHourlyRow } from '../dashboard-health-score.vue'
  import { HEALTH_SCORE_COPY, type HealthScoreCopy } from '../health-score-copy'

  export interface HourlyScoreCardProps {
    /** One tracker row per application. */
    hourly: HealthScoreHourlyRow[]
    /** The period is loading. */
    loading: boolean
    /** Why the period could not load. */
    error: string
    /** The period in words, for the empty state. */
    phrase: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HealthScoreCopy>
  }

  const props = withDefaults(defineProps<HourlyScoreCardProps>(), {
    labels: () => ({})
  })

  const copy = computed<HealthScoreCopy>(() => ({ ...HEALTH_SCORE_COPY, ...props.labels }))

  const hourOf = (label: string | undefined) => (label ?? '').split(' · ')[0] ?? ''
  const firstHour = computed(() => hourOf(props.hourly[0]?.blocks[0]?.label))
  const lastHour = computed(() => hourOf(props.hourly[0]?.blocks.at(-1)?.label))
</script>

<template>
  <ChartCard :span="12">
    <ChartCard.Header>
      <span class="inline-flex min-w-0 items-center gap-(--spacing-2xs)">
        <ChartCard.Title>{{ copy.hourlyScore }}</ChartCard.Title>
        <Hint :content="copy.hourlyScoreHint" />
      </span>
    </ChartCard.Header>
    <ChartCard.Content>
      <div
        v-if="error"
        data-slot="unavailable-band"
        aria-hidden="true"
        class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
      />
      <ul
        v-else-if="loading"
        aria-busy="true"
        class="flex flex-col gap-(--spacing-sm)"
      >
        <li
          v-for="index in 4"
          :key="index"
          class="grid grid-cols-1 items-center gap-(--spacing-xs) md:grid-cols-[minmax(0,9rem)_1fr_4rem] md:gap-(--spacing-md)"
        >
          <Skeleton
            width="70%"
            height="1rem"
          />
          <Tracker
            :items="[]"
            loading
          />
          <Skeleton
            width="3rem"
            height="1.25rem"
          />
        </li>
      </ul>
      <ul
        v-else-if="hourly.length"
        class="flex flex-col gap-(--spacing-sm)"
      >
        <li
          v-for="application in hourly"
          :key="application.id"
          class="grid grid-cols-1 items-center gap-(--spacing-xs) md:grid-cols-[minmax(0,9rem)_1fr_4rem] md:gap-(--spacing-md)"
        >
          <span class="truncate text-label-md text-(--text-default)">{{ application.name }}</span>
          <Tracker
            :items="application.blocks"
            :aria-label="copy.scorePerHour(application.name)"
          />
          <span class="flex md:justify-end">
            <Tag
              :label="application.band.label"
              :severity="application.band.severity"
              size="small"
            />
          </span>
        </li>
        <li
          v-if="firstHour"
          aria-hidden="true"
          class="grid grid-cols-1 gap-(--spacing-xs) md:grid-cols-[minmax(0,9rem)_1fr_4rem] md:gap-(--spacing-md)"
          data-testid="dashboard-health-score__hours"
        >
          <span class="hidden md:block" />
          <span class="flex justify-between text-label-sm text-(--text-muted) tabular-nums">
            <span>{{ firstHour }}</span>
            <span>{{ lastHour }}</span>
          </span>
        </li>
      </ul>
      <EmptyState
        v-else
        size="small"
        icon="az az-chart-bar"
        :title="copy.noSamples(phrase)"
        :description="copy.hourlyEmptyDescription"
      />
    </ChartCard.Content>
  </ChartCard>
</template>
```

## `parts/open-incidents-card.vue`

```ts
<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import EmptyState from '@aziontech/ui/empty-state'
  import Item from '@aziontech/ui/item'
  import Skeleton from '@aziontech/ui/skeleton'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import type { HealthScoreIncident } from '../dashboard-health-score.vue'
  import { HEALTH_SCORE_COPY, type HealthScoreCopy } from '../health-score-copy'

  export interface OpenIncidentsCardProps {
    /** The incidents still open. */
    incidents: HealthScoreIncident[]
    /** The period is loading. */
    loading: boolean
    /** Why the period could not load. */
    error: string
    /** The period in words, for the empty state. */
    phrase: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<HealthScoreCopy>
  }

  const props = withDefaults(defineProps<OpenIncidentsCardProps>(), {
    labels: () => ({})
  })

  const copy = computed<HealthScoreCopy>(() => ({ ...HEALTH_SCORE_COPY, ...props.labels }))
</script>

<template>
  <Card
    :title="copy.openIncidents"
    :padded="error !== ''"
  >
    <template #default>
      <div
        v-if="error"
        data-slot="unavailable-band"
        aria-hidden="true"
        class="h-12 w-full rounded-(--shape-control) bg-(--bg-placeholder)"
      />
      <Item.List
        v-else-if="loading"
        key="item.list-1"
        aria-busy="true"
      >
        <Item
          v-for="index in 3"
          :key="index"
          size="small"
          role="listitem"
        >
          <Item.Media>
            <Skeleton
              variant="rectangle"
              width="2rem"
              height="2rem"
            />
          </Item.Media>
          <Item.Content>
            <div class="flex flex-col gap-(--spacing-xs)">
              <Skeleton
                width="30%"
                height="1rem"
              />
              <Skeleton
                width="55%"
                height="0.75rem"
              />
            </div>
          </Item.Content>
        </Item>
      </Item.List>
      <Item.List
        key="item.list-2"
        v-else-if="incidents.length"
      >
        <Item
          v-for="incident in incidents"
          :key="incident.id"
          :href="`/incidents/${incident.id}`"
          size="small"
        >
          <Item.Media type="icon">
            <i
              :class="incident.icon"
              aria-hidden="true"
            />
          </Item.Media>
          <Item.Content>
            <Item.Title>{{ incident.name }} · {{ incident.cause }}</Item.Title>
            <Item.Description>
              {{ incident.scope }} · {{ copy.incidentImpact(incident.devices, incident.share) }} ·
              {{ copy.opened }}
              <time :datetime="incident.opened">{{ incident.openedLabel }}</time>
            </Item.Description>
          </Item.Content>
          <Item.Actions>
            <Tag
              :label="incident.band.label"
              :severity="incident.band.severity"
              size="small"
            />
          </Item.Actions>
        </Item>
      </Item.List>
      <div
        v-else
        class="p-(--spacing-md)"
      >
        <EmptyState
          :heading-level="3"
          size="small"
          icon="az az-circle-check"
          :title="copy.noOpenIncidents(phrase)"
          :description="copy.noOpenIncidentsDescription"
        />
      </div>
    </template>
  </Card>
</template>
```
