# DashboardSecurity API (`dashboard/dashboard-security`)

> The sections of [DashboardSecurity](../dashboard-security.md) this page holds in full: Data.

## Data

The block takes its records through props and emits every action; it fetches nothing. `SecuritySummary`, `SecurityMetric`, `SecurityMatchedRequests`, `SecuritySourceIp`, `SecurityAttentionEntry`, `SecurityCardChanges`, `SecurityPeriodRange`, `SecurityPeriod`, `SecurityCardId` and `SecurityDashboardProps` are exported from `dashboard-security.vue`. A data prop left out shows the empty state, never sample data; `sample.ts` holds sample records for the previews, and only the variants import it. Download CSV and Copy query run in the browser on the data the block holds.

| Prop / model | Type | What it does |
| --- | --- | --- |
| `summary` | `SecuritySummary` | The three tiles: value, change and sparkline. A `null` value shows a dash. |
| `matchedRequests` | `SecurityMatchedRequests` | The Blocked and Logged series with their labels. |
| `categories` | `BarListItem[]` | Blocked requests by attack category. |
| `countries` | `BarListItem[]` | Blocked requests by country. |
| `sourceIps` | `SecuritySourceIp[]` | The Top source IPs rows; the search runs on them in the browser. |
| `attention` | `SecurityAttentionEntry[]` | The Needs attention list, each with the link that resolves it. |
| `changes` | `SecurityCardChanges` | Each card's change against the previous period, in percent; a rise is danger, a fall success. |
| `range` | `SecurityPeriodRange` | The start and end of the period, written into the copied query. Left out, the selected period counted back from now. |
| `loading` | `boolean` | The period is loading: tiles, charts and the table show Skeletons, the card actions disable. |
| `error` | `string` | Why the period could not load; one danger `Alert` under the heading shows it with Try again, and the regions show a quiet gray band |
| `v-model:period` | `SecurityPeriod` | The period the tiles compare against; refetch when it changes. Defaults to `24h`. |
| `defaultSearch` | `string` | The Source IP search the dashboard opens with. |
| `labels` | `SecurityDashboardLabels` | Copy that replaces the English defaults, key by key. |

Every region empty (`[]` lists and no series) is the no-rule-set state: one `EmptyState` with `Add rule set` replaces the grid.

| Event | Payload | When |
| --- | --- | --- |
| `retry` | `(event)` | Try again in the page's error alert. |

**By actor (`parts/actor-page.vue`).** The ByActor variant is a separate page with its own props; the record types are exported from `security-actors.ts`. A list left out shows its empty state and a figure left out reads as a dash.

| Prop / model | Type | What it does |
| --- | --- | --- |
| `figures` | `ActorFigures` | The value and change of each outcome tile, by tile id. |
| `intervals` | `ChartLabel[]` | One label per interval of the outcomes chart. |
| `outcomes` | `ChartSeries[]` | The outcomes over time, one series per outcome. |
| `actors` | `BarListItem[]` | Requests per actor; the names are also the values of the Actor filter. |
| `categories` | `BarListItem[]` | Requests per category; the names are also the values of the Category filter. |
| `destinations` | `BarListItem[]` | Requests per destination. |
| `rows` | `ActorActivityRow[]` | The request log, each row with the rule that decided it. The filters run on it in the browser. |
| `loading` | `boolean` | The first load of the period; every card holds a skeleton. |
| `error` | `string` | Why the period could not load: an alert with Try again, figures as dashes and quiet bands in the cards. Empty hides it. |
| `labels` | `SecurityDashboardLabels` | Copy that replaces the English defaults, key by key. |
| `v-model:period` | `SecurityPeriod` | The selected period; refetch when it changes. Defaults to `24h`. |

It emits `refresh (event)` from the page heading and `retry (event)` from the error alert.

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import { useSecurityMetrics } from '@/api'
  import DashboardSecurity, { type SecurityPeriod } from './dashboard-security.vue'

  const period = ref<SecurityPeriod>('24h')
  const { data, pending, error, refresh } = useSecurityMetrics(period)
</script>

<template>
  <DashboardSecurity
    v-model:period="period"
    :summary="data?.summary"
    :matched-requests="data?.matched"
    :categories="data?.categories ?? []"
    :countries="data?.countries ?? []"
    :source-ips="data?.sourceIps ?? []"
    :attention="data?.attention ?? []"
    :changes="data?.changes"
    :range="data?.range"
    :loading="pending"
    :error="error ? 'Check your connection and retry.' : ''"
    @retry="refresh"
  />
</template>
```

The page never imports `sample.ts`, so you may delete it once your data is in place.
