# DashboardSecurity API (`dashboard/dashboard-security`)

> The sections of [DashboardSecurity](../dashboard-security.md) this page holds in full: Data.

## Data

The block takes its records through props and emits every action; it fetches nothing. `SecuritySummary`, `SecurityMetric`, `SecurityMatchedRequests`, `SecuritySourceIp`, `SecurityAttentionEntry`, `SecurityCardChanges`, `SecurityPeriodRange`, `SecurityPeriod`, `SecurityCardId` and `SecurityDashboardProps` are exported from `dashboard-security.vue`, and `sample.ts` holds the sample figures, series, breakdowns, IPs and attention entries the block renders when a data prop is left out (and never while `loading` or `error` is set). Download CSV and Copy query run in the browser on the data the block holds. The ByActor variant is a separate page and keeps its own sample log.

| Prop / model | Type | What it does |
| --- | --- | --- |
| `summary` | `SecuritySummary` | The three tiles: value, change and sparkline. A `null` value shows a dash. |
| `matchedRequests` | `SecurityMatchedRequests` | The Blocked and Logged series with their labels. |
| `categories` | `BarListItem[]` | Blocked requests by attack category. |
| `countries` | `BarListItem[]` | Blocked requests by country. |
| `sourceIps` | `SecuritySourceIp[]` | The Top source IPs rows; the search runs on them in the browser. |
| `attention` | `SecurityAttentionEntry[]` | The Needs attention list, each with the link that resolves it. |
| `changes` | `SecurityCardChanges` | Each card's change against the previous period, in percent; a rise is danger, a fall success. |
| `range` | `SecurityPeriodRange` | The start and end of the period, written into the copied query. |
| `loading` | `boolean` | The period is loading: tiles, charts and the table show Skeletons, the card actions disable. |
| `error` | `string` | Why the period could not load; one danger `Alert` under the heading shows it with Try again, and the regions show a quiet gray band |
| `v-model:period` | `SecurityPeriod` | The period the tiles compare against; refetch when it changes. Defaults to `24h`. |
| `defaultSearch` | `string` | The Source IP search the dashboard opens with. |

Every region empty (`[]` lists and no series) is the no-rule-set state: one `EmptyState` with `Add rule set` replaces the grid.

| Event | Payload | When |
| --- | --- | --- |
| `retry` | `(event)` | Try again in the page's error alert. |

To go live, render the block from a page that owns the request and pass what it returns:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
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

Then delete `sample.ts` and its import.
