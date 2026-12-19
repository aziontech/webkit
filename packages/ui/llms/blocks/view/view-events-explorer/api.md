# ViewEventsExplorer API (`view/view-events-explorer`)

> The sections of [ViewEventsExplorer](../view-events-explorer.md) this page holds in full: Data.

## Data

The block takes its events through props and emits every action; it fetches nothing. `EventsExplorerEvent`, `EventsExplorerField`, `EventsExplorerBucket`, `EventsExplorerProps` and the other types are exported from `view-events-explorer.vue`, and `sample.ts` holds the sample events, fields and clock. The block never imports it statically: only when `events` or `fields` is left out does it load the file with `import('../sample')` (holding its loading state until the sample events arrive, and never rendering them while `loading` or `error` is set), so a page that passes both ships no sample. The variants import the sample and pass it as props. The filters (the period included), the search and the page are models the page can own, so it can run them on the server.

| Prop / model | Type | What it does |
| --- | --- | --- |
| `events` | `EventsExplorerEvent[]` | The events: `id`, `at`, `source`, `level`, `message`, optional `spans` (the `TraceSpan`s of the request, shown as its trace in the document) and one key per field. Pass `[]` for a workspace with no traffic. |
| `fields` | `EventsExplorerField[]` | The fields, in order; the columns, the fields panel and the document follow them. Core fields stay shown, and the first columns are `host` and `status` when the fields have them, else the first two others, so every shown column keeps its minimum width at 1280 px with the fields panel open (Remote address and the rest are one click away in the fields panel); `time` and `sourceLabel` are derived from `at` and `source`. |
| `categories` | `EventsExplorerFieldCategory[]` | The groups of the fields panel, in order. Left out with `fields` given, one group per `category` the fields name. |
| `buckets` | `EventsExplorerBucket[]` | The volume chart bars, per level. Left out, the block counts them from the events in the period. |
| `summary` | `EventsExplorerSummary` | Events, Errors and Avg request time. Left out, counted from the events that match. |
| `total` | `number` | Server mode: every match on the server. `events` is then the page the server filtered, the block does not filter, search or slice it, and the pages follow `page` and `pageSize`. |
| `now` | `Date` | Where relative periods end (Last hour ends now). Left out, the sample clock with the sample events, else the time the block mounted; a live page passes the time of its request. |
| `paging` | `'pages' \| 'more'` | How the log reaches older events, one mode at a time. `pages` (default) shows the pagination footer and follows `page` and `pageSize`; `more` drops the footer and shows one growing list that emits `load-more` at its end. |
| `moreRows`, `loadingMore` | `boolean` | With `paging="more"`: more events exist after the last one, and the next ones are loading; the table offers to load more and emits `load-more`. Ignored with `pages`. |
| `loading` | `boolean` | A request is in flight: `Skeleton`s hold the summary and the chart, the table shows its loading rows and Refresh spins. |
| `error` | `ResourceErrorInput` | Why the events failed to load, a message or a typed API error: 401/403 shows the permission state, 404/410 the not-found state, anything else the danger `Alert` with Retry. |
| `v-model:filters` | `EventsExplorerFilters` | Applied values per field id; each shows as a `Field = value` token. `period` holds the range: `15m`, `1h`, `6h`, `24h` or `{ start, end }` (the chart brush writes one). Starts at `24h`. |
| `v-model:search` | `string` | The search text. |
| `v-model:page` | `number` | The table page, 1-based, back to `1` when the filters or the search change. |
| `v-model:page-size` | `number` | Rows per page, `25` by default. |
| `timeZone` | `string` | The IANA zone the times, the chart and the period are written in, and the zone the controls row names. `UTC` by default. |
| `match` | `(event) => boolean` | A test every event must pass besides the filters, such as a typed query (Query passes its `PropertyFilter` query here). |
| `v-model:exclusions` | `EventsExplorerFilters` | Values per field id the log hides; each shows as a removable `Field != value` token of the filter. |
| `v-model:selected-key` | `string` | The id of the event whose document is open; empty for none. |
| `labels` | `EventsExplorerLabels` | Copy that replaces the English defaults of `lib/events-explorer-copy.ts`, key by key. |

| Slot | Props | What it replaces |
| --- | --- | --- |
| `toolbar` | `{ exportCsv, exportDisabled }` | The controls row. Query puts its time range, zone, query bar and saved and recent queries here; `exportCsv` downloads the log shown. |
| `document-fields` | `{ event, fields }` | The fields of the open event in its document. `fields` lists every field with a value (`EventsExplorerDocumentField`); EventDocument adds search, Filter by and Exclude. |

| Event | Payload | When |
| --- | --- | --- |
| `refresh` | `(event)` | Refresh in the controls row. |
| `retry` | `(event)` | Retry in the error alert. |
| `select` | `(event, record)` | An event was opened, from its detail button or a row click. |
| `load-more` | `(event)` | The end of the loaded events neared, with `paging="more"` and `moreRows` set. |

To go live, render the block from a page that owns the query and pass what it returns:

```vue
<script setup lang="ts">
  import { ref } from 'vue'

  import ViewEventsExplorer, { type EventsExplorerFilters } from './view-events-explorer.vue'

  const filters = ref<EventsExplorerFilters>({ period: ['24h'] })
  const search = ref('')
  const page = ref(1)
  const pageSize = ref(25)
  const { data, pending, error, refresh } = useEvents({ filters, search, page, pageSize })
  const loadError = "Couldn't load events. Check your connection and retry."
</script>

<template>
  <ViewEventsExplorer
    v-model:filters="filters"
    v-model:search="search"
    v-model:page="page"
    v-model:page-size="pageSize"
    :events="data?.events ?? []"
    :fields="data?.fields"
    :buckets="data?.buckets"
    :summary="data?.summary"
    :total="data?.total"
    :now="data?.requestedAt"
    :loading="pending"
    :error="error ? loadError : ''"
    @refresh="refresh"
    @retry="refresh"
  />
</template>
```

Pass `events` and `fields` (its own list) and the sample never loads; then delete `sample.ts`. A log that streams instead of paging passes `paging="more"` with `moreRows`, and appends the next events on `load-more`; it never shows page numbers too.

**The four core columns.** Every `fields` list starts with these four, marked `core: true`, so the log always says when, how bad, from where and what:

| Field id | Column | Read from |
| --- | --- | --- |
| `time` | Time | Derived from the event's `at`, written in `timeZone`; don't put a `time` key on the event. |
| `level` | Level | The event's `level` (`Error`, `Warning`, `Info`, `Debug`), drawn as a small `Tag` in its severity. |
| `sourceLabel` | Source | Derived from the event's `source` (`http` reads HTTP Requests, `security` Security, `services` Services, `access` Access Control; any other key shows as written). |
| `message` | Event | The event's `message`; mark it `principal: true` so it takes the spare width. |

```ts
const fields: EventsExplorerField[] = [
  { id: 'time', label: 'Time', core: true, minWidth: 80, mono: true },
  { id: 'level', label: 'Level', core: true, minWidth: 104 },
  { id: 'sourceLabel', label: 'Source', core: true, minWidth: 80 },
  { id: 'message', label: 'Event', core: true, principal: true, grow: 3 },
  { id: 'host', label: 'Host', category: 'request', minWidth: 160, mono: true }
]
```

The time zones the Query variant's Time zone `Select` offers come from `lib/time-zones.ts` (`defaultTimeZones`, `zoneLabel`), not from `sample.ts`; pass the console's own list through the `timeZones` prop of `parts/query-toolbar.vue`.
