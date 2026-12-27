# DashboardHome API (`dashboard/dashboard-home`)

> The sections of [DashboardHome](../dashboard-home.md) this page holds in full: Data, Live on API v6.

## Data

The block takes its figures and rows through props and emits every action; it fetches nothing. `HomeDashboardProps` and the record types (`HomeDashboardMetrics`, `HomeDashboardResource`, `HomeDashboardDomainAvailability`) are exported from `dashboard-home.vue`. A data prop left out shows the empty state, never sample data; `sample.ts` holds sample records for the previews, and only the variants import it. The default tile labels and hints and the panel headings come from the copy catalog (`home-copy.ts`, replaced key by key through `labels`), the units from `home-metrics.ts`; pass `tiles` to change the tiles.

| Prop | Type | What it does |
| --- | --- | --- |
| `userName` | `string` | The first name in the greeting. Left out, the greeting stands alone. |
| `greeting` | `string` | The time-of-day greeting before it; defaults to `Good morning`. |
| `tiles` | `HomeDashboardTile[]` | The usage tiles, in order: `id`, `label`, `unit`, the `hint` sentence and `inverse` when a rise is bad. Four or five; left out, the four default tiles. |
| `metrics` | `HomeDashboardMetrics` | The value and delta of each usage tile, keyed by tile id; a tile left out reads as a dash. |
| `workloads` | `HomeDashboardResource[] \| null` | The Workloads panel rows, each with its `href`; `null` hides the panel. |
| `applications` | `HomeDashboardResource[] \| null` | The Applications panel rows; `null` hides the panel. |
| `domains` | `HomeDashboardResource[] \| null` | The Domains panel rows; `null` hides the panel. |
| `recents` | `HomeDashboardResource[] \| null` | The Recents panel rows, most recent first, each with its `typeLabel` and product `icon`; `null` hides the panel. |
| `domainAvailability` | `HomeDashboardDomainAvailability` | The answer to the last `check-domain`; the popover shows `Checking` until its `name` matches the field, and an `error` with Try again. |
| `checkingDomain` | `boolean` | The domain check is in flight; the popover shows `Checking` even when an older answer matches. The block never answers itself. |
| `labels` | `HomeDashboardLabels` | Copy that replaces the English defaults, key by key. |
| `loading` | `boolean` | Home's data is loading: the tiles and the panels hold a `Skeleton`. |
| `error` | `string` | Why the period could not load; one danger `Alert` under the heading shows it with Try again, and the regions show a quiet gray band |
| `comparison` | `string` | What every usage delta compares against, read beside it. |

With all four lists left out or `[]` (an account that owns nothing), the page becomes the first-access screen. Pass `loading` until the lists arrive, so it never flashes.

| Slot | What it holds |
| --- | --- |
| `default` | One page section under the resource panels, such as `dashboard/dashboard-configurable` with `headingLevel` 2. Filled, the populated Home stops fitting the screen at `xl`: the panels take their rows' height and the root scrolls as one page. The first-access screen does not render it. |

| Event | Payload | When |
| --- | --- | --- |
| `retry` | `(event)` | Try again in the page's error alert. |
| `create-project` | `(event)` | Create project on the first-access screen. |
| `check-domain` | `(event, name)` | A valid domain stayed in the field for 900 ms, Enter was pressed before that, or Try again after a failed check; answer with `domainAvailability`. |
| `register-domain` | `(event, name)` | Register under an available domain. |

Every row and panel heading is a link (`href`), so navigation needs no event. To go live, render the block from a page that owns the requests and pass what they return:

```vue
<script setup lang="ts">
  import { ref } from 'vue'

  import { isRegistered, useHome } from '@/api'
  import DashboardHome, { type HomeDashboardDomainAvailability } from './dashboard-home.vue'

  const { data, pending, error, refresh } = useHome()
  const availability = ref<HomeDashboardDomainAvailability>()
  const checking = ref(false)
  let latest = ''
  const checkDomain = async (_event: Event, name: string) => {
    latest = name
    checking.value = true
    let answer: HomeDashboardDomainAvailability
    try {
      answer = { name, registered: await isRegistered(name) }
    } catch {
      answer = { name, registered: false, error: `Could not check ${name}. Check your connection.` }
    }
    if (latest !== name) return
    availability.value = answer
    checking.value = false
  }
</script>

<template>
  <DashboardHome
    :user-name="data?.user.firstName"
    :metrics="data?.usage"
    :workloads="data?.workloads ?? []"
    :applications="data?.applications ?? []"
    :domains="data?.domains ?? null"
    :recents="data?.recents ?? []"
    :domain-availability="availability"
    :checking-domain="checking"
    :loading="pending"
    :error="error ? 'Check your connection and retry.' : ''"
    @retry="refresh"
    @check-domain="checkDomain"
  />
</template>
```

Keep the `latest` guard: a slow answer for an earlier domain must not replace the one on screen. Answer a failed check too, with `error`, or the popover stays on `Checking`.

The page never imports `sample.ts`, so you may delete it once your data is in place.

## Live on API v6

The paths below come from a review of the API v6, not from a pinned contract: check each one against the API reference before you wire it. A path marked not pinned yet has no confirmed endpoint.

Home gathers several sources, and per the review only some of them are v6 REST resources: the usage figures come from GraphQL, and Domains is not a v6 resource.

| Prop / event | Source (per the review) | Method |
| --- | --- | --- |
| `metrics` | the GraphQL metrics API, one query for the period | GraphQL query, not pinned yet |
| `workloads` | the v6 workloads list, first page | `GET`, path not pinned yet |
| `applications` | the v6 applications list, first page | `GET`, path not pinned yet |
| `domains` | not a v6 resource | none: pass `null` |
| `recents` | the app's own record of what the person opened | local only |
| `userName` | the signed-in account; identity is not a v6 resource | the app's session, not pinned yet |
| `check-domain` | a domain availability check | not pinned yet |
| `register-domain` | a domain registration | not pinned yet |
| `retry` | every request above again | as above |

| Block field | Source | When there is no source |
| --- | --- | --- |
| `metrics[tile].value`, `.delta` | GraphQL | leave the tile out of `metrics`: it reads as a dash, never a zero |
| `HomeDashboardResource.name`, `href` | the resource's `name` and its route | always present for a listed row |
| `icon` | the resource's product | left out: the panel's product icon |
| `typeLabel` (Recents) | the app's own record | local only |
| Domains panel | none in v6 | pass `null`: the panel is hidden and the grid closes up; `[]` would claim No domains yet |

**No v6 source: usage figures.** The figures are GraphQL, not v6. A tile the query cannot fill stays a dash with its `Hint`; while the query fails, the usage band and the remote panels show the unavailable band under the one Try again alert, and Recents stays on screen because it is local.

First access reads only the lists that have a source: with `domains` passed as `null`, an account whose workloads, applications and recents are all empty opens the first-access screen.
