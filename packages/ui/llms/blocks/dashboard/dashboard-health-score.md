# DashboardHealthScore (`dashboard/dashboard-health-score`)

> How well applications perform for people, as one score out of 100: the score over time, rankings per application and location, hourly bands and open incidents. Use it when a banded score answers the question. For latency per service use `dashboard/dashboard-service-monitoring`.

- Surface: app
- Source: `blocks/dashboard/dashboard-health-score/dashboard-health-score.vue` in `@aziontech/ui`
- MCP: `get_block("dashboard/dashboard-health-score")`
- Components: [Alert](../../components/alert.md), [BarList](../../components/bar-list.md), [Card](../../components/card.md), [Chart](../../components/chart.md), [ChartCard](../../components/chart-card.md), [EmptyState](../../components/empty-state.md), [Hint](../../components/hint.md), [Item](../../components/item.md), [ListState](../../components/list-state.md), [PageHeader](../../components/page-header.md), [Select](../../components/select.md), [Skeleton](../../components/skeleton.md), [StatTile](../../components/stat-tile.md), [Tag](../../components/tag.md), [Tracker](../../components/tracker.md), `use-locale`
- Skills: `azion-ui-data-viz`, `azion-ui-states`

## Asked as

health score; health dashboard; performance score; web vitals; score bands; quality score; pontuação de saúde; painel de saúde; nota de desempenho; real user monitoring; rum; core web vitals; page load time; monitoramento de usuário real; banded score

The page that answers "how well does this work for the people who use it, and where is it worst?". Experience is reduced to one score out of 100 with three bands (Good at 80 or more, Fair from 50 to 79, Poor under 50). The page shows the overall score and its trend, ranks applications and locations lowest first with the top cause of poor samples, gives each application an hour-by-hour strip, and ends in the open incidents that need someone's attention.

This block is a page body: render it in the default slot of `ConsoleLayout` (`shell/shell-console`), which owns the rail, the header and the `main`.

## When to use

- Use dashboard-health-score when many signals roll up into one banded score (including real-user web vitals).
- Many raw signals (latency, packet loss, DNS time, Wi-Fi signal) are combined into one score the reader can act on.
- The score has fixed bands that mean the same thing everywhere on the page.
- The reader's job is to find the worst application or place and the cause behind it.

## When not to use

- The raw metrics themselves (p50, p95, error rate) matter more than a score: use `dashboard/dashboard-service-monitoring`.
- A pass or fail verdict per item: use `dashboard/dashboard-scan-results`.
- Alerts triaged by severity: use `dashboard/dashboard-alerts`.

## Building blocks

### A. Page heading — `PageHeader` (required)

Title `Experience score` with one sentence on what it measures. Actions hold the period.

### B. Period — `Select` (required)

The header period `Select` keeps the default bordered `outline` variant, never `variant="ghost"`: the period is a control the reader changes, so it reads as one.

`Last hour`, `Last 24 hours`, `Last 7 days`, labelled `Period`. Empty states name the period back to the reader.

### C. Cards — `ChartCard` (required)

`Overall score` spans the grid; `Score per application` and `Score per location` share a row; `Hourly score` follows.

### D. Definitions — `Hint` (required)

The overall score's `Hint` states the bands: `Average of every sample in the period, out of 100. Good is 80 or more, fair 50 to 79, poor under 50.`

### E. Overall figure — `Skeleton` (required)

The overall score is the card's own figure, unboxed: the number in `text-heading-lg` with a muted `/ 100`, no second label (the card title already says `Overall score`) and no delta, with the top cause of poor samples under it. A `Skeleton` takes its place while loading, and a dash prints when the period has no score. A bordered `StatTile` inside the card would box the figure twice.

### F. Band — `Tag` (required)

The band word (`Good`, `Fair`, `Poor`) with its status severity, beside the overall score, at the end of every hourly row and on each incident. The band is always written; color reinforces it.

### G. Loading placeholders — `Skeleton` (required)

Holds the hourly row labels, band tags and incident rows while the period loads.

### H. Score per hour — `Chart` (required)

A line of the overall score per hour beside the figure and the top cause of poor samples.

### I. Rankings — `BarList` (required)

Score per application and per location, sorted lowest first, because the reader looks for the worst. Each row names its top cause (`Video calls: packet loss`).

### J. Hourly strips — `Tracker` (required)

One strip per application, one block per hour colored by band, with an `aria-label` (`Video calls, score per hour`) and a label on each block (`08:00, 35, Poor`). Under the strips, the first and last hour mark the time axis. The band at the end of each row comes from the same thresholds as the score per application (`Video calls` at 48 is `Poor`), never from a separate field.

### K. Empty regions — `EmptyState` (required)

Every region names the period and what fills it: `No samples in the last 24 hours` / `Scores appear once devices report their first samples. Select a longer period.`

### L. Open incidents — `Card` (required)

A card titled `Open incidents` under the grid.

### M. Incident rows — `Item` (required)

One `Item` per incident, with `href` to the page that investigates it (the record's `href`, such as `/real-time-events`) so the whole row is a link: what is affected, the cause, how many devices and what share of samples, when it opened, and its band.

### N. Real-user monitoring — `PageHeader`, `Select`, `StatTile`, `Hint` (optional)

Variant RealUser only: the timings measured in the reader's browsers that such a score is built from. Title `Real-user monitoring`, and a medium Period `Select` (`Last hour`, `Last 24 hours`, `Last 7 days`, `Last 30 days`) in the `PageHeader` actions drives every figure. Four vitals `StatTile`s (`variant="sans"`) lead: `Page load time`, `Largest contentful paint`, `Interaction to next paint` (the Core Web Vital that replaced First input delay in 2024), `Sessions`, each a median value beside its unit (`s`, `ms`, `K`) with no delta, and a `Hint` in the aside that defines the timing and its thresholds. The two Core Web Vitals carry their rating as a small `Tag` in the aside: `Good` (success), `Needs improvement` (warning) or `Poor` (danger), at 2.5 s and 4 s for Largest contentful paint and 200 ms and 500 ms for Interaction to next paint. Under them, a two-column grid of trend `StatTile`s, one per vital, each with the latest value, its unit, a sparkline of the period and `Last hour`, the window of that latest value, in the aside. A timing has no "previous period" the reader acts on here, so these tiles carry no delta and no `inverse`.

### O. Load failure — `Alert` (required)

When `error` is set, one danger `Alert` under the page heading says `Could not load <page>.` followed by the message, with Try again, which emits `retry`. Every region keeps its header and shows a quiet gray band in place of its content, with no words: the one page alert carries the message, and each tile shows a dash over a neutral `Could not load` band, so one failed request reads as one problem instead of a wall of red banners.

## Data

The block takes its records through props and emits every action; it fetches nothing. `HealthScoreOverall`, `HealthScoreHourlyRow`, `HealthScoreIncident`, `HealthScoreBand`, `HealthScorePeriod` and `HealthScoreDashboardProps` are exported from `dashboard-health-score.vue`. A data prop left out shows the empty state, never sample data; `sample.ts` holds sample records for the previews, and only the variants import it.

| Prop / model | Type | What it does |
| --- | --- | --- |
| `overall` | `HealthScoreOverall` | The score, its band, the top cause and the score line with its labels. `score: null` shows a dash, no band. |
| `applications` | `BarListItem[]` | Score per application, lowest first; the cause goes in the name (`Video calls: packet loss`). |
| `locations` | `BarListItem[]` | Score per location, the same shape. |
| `hourly` | `HealthScoreHourlyRow[]` | One tracker row per application with one block per hour. |
| `incidents` | `HealthScoreIncident[]` | The incidents still open, each linking to its `href`. Pass `[]` for `No open incidents`. |
| `loading` | `boolean` | The period is loading: every region shows its Skeleton. |
| `error` | `string` | Why the period could not load; one danger `Alert` under the heading shows it with Try again, and the regions show a quiet gray band |
| `v-model:period` | `HealthScorePeriod` | The period every region reads and the empty states name; refetch when it changes. Takes the keys `1h`, `24h` and `7d` (labels from the copy catalog); defaults to `24h`. |
| `labels` | `HealthScoreDashboardLabels` | Copy that replaces the English defaults, key by key. |

| Event | Payload | When |
| --- | --- | --- |
| `retry` | `(event)` | Try again in the page's error alert. |

**Real-user monitoring (`parts/real-user-page.vue`).** The RealUser variant is a separate page with its own props; `RealUserTrends` is exported from `real-user-vitals.ts`. It emits `retry (event)` from the error alert.

| Prop / model | Type | What it does |
| --- | --- | --- |
| `trends` | `RealUserTrends` | The hourly values of each vital in the period, by vital id. The tiles read their median (their sum for `sessions`). A vital left out reads as a dash. |
| `loading` | `boolean` | The first load of the period; every card holds a skeleton. |
| `error` | `string` | Why the period could not load: an alert with Try again, figures as dashes and quiet bands in the cards. Empty hides it. |
| `labels` | `HealthScoreDashboardLabels` | Copy that replaces the English defaults, key by key. |
| `v-model:period` | `string` | The selected period (`1h`, `24h`, `7d`, `30d`); refetch when it changes. Defaults to `24h`. |

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import { useExperienceScore } from '@/api'
  import DashboardHealthScore, { type HealthScorePeriod } from './dashboard-health-score.vue'

  const period = ref<HealthScorePeriod>('24h')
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

The page never imports `sample.ts`, so you may delete it once your data is in place.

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
- **Cause:** subject, a colon, the cause in lowercase. `CRM: slow DNS lookups`.
- **RealUser:** title `Real-user monitoring`, description `Real-user timings collected in the browser, for the selected period.`; tile labels are the timing in sentence case (`Interaction to next paint`); the aside of a trend tile is `Last hour`, the window of the latest value, whatever the period.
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
- Error: `error` is set; one danger `Alert` under the heading names what did not load, carries the message and offers Try again; tiles show a dash over a quiet band and every region keeps its header over a quiet gray band

## Related

- `dashboard/dashboard-service-monitoring`: the raw latency and error metrics.
- `dashboard/dashboard-alerts`: when incidents are triaged as alerts by severity.
- `Tracker`: hour-by-hour status strips.

## Variants

- `Default` — primary (the files below)
- `Loading` — Use while the period loads: pass `loading`. The chart, rankings, trackers and incidents hold a Skeleton.
- `Empty` — Use when the period has no samples: the score reads as a dash and each region says what fills it.
- `Error` — Use when the period could not load: pass the message in `error`, and answer `retry`.
- `RealUser` — Use for the web vitals behind the score: median load, paint and interaction times, sessions and their trends.

Each variant is the same screen in another state: `get_block("dashboard/dashboard-health-score", { variant })`, or the file under `blocks/dashboard/dashboard-health-score/variants/`.

## Files

The code ships in `@aziontech/ui`: open each file, copy the block with `npx @aziontech/ui add dashboard/dashboard-health-score`, or read every file on [dashboard-health-score/code.md](dashboard-health-score/code.md).

- `blocks/dashboard/dashboard-health-score/dashboard-health-score.vue` (`Default`)
- `blocks/dashboard/dashboard-health-score/sample.ts`
- `blocks/dashboard/dashboard-health-score/health-score-copy.ts`
- `blocks/dashboard/dashboard-health-score/parts/hourly-score-card.vue`
- `blocks/dashboard/dashboard-health-score/parts/open-incidents-card.vue`
- `blocks/dashboard/dashboard-health-score/real-user-vitals.ts`
