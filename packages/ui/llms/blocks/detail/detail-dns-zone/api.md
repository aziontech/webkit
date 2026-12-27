# DetailDnsZone API (`detail/detail-dns-zone`)

> The sections of [DetailDnsZone](../detail-dns-zone.md) this page holds in full: Data.

## Data

The page takes the zone, its records and both requests' state through props and emits every action; it fetches nothing and fakes no save or refresh. `DnsZoneDetailZone`, `DnsZoneDetailRecord`, `DnsZoneDetailSettings` and `DnsZoneDetailProps` are exported from `detail-dns-zone.vue`, and `sample.ts` holds the sample zone and record the page renders when `zone` or `records` is left out (the records never while `loading` or `error` is set). The settings form keeps its own draft; `zone` is the baseline Discard returns to, and a new `zone` resets the form to it.

| Prop | Type | What it does |
| --- | --- | --- |
| `zone` | `DnsZoneDetailZone` | Name, domain, DNSSEC and Active for the form, plus the nameservers and the DNSSEC key values to copy. |
| `records` | `DnsZoneDetailRecord[]` | The records table; the filter, the sort and the pages run on them in the browser. Pass `[]` for a zone with none. |
| `loading` | `boolean` | The records request is in flight: Refresh spins and the table shows its loading state. |
| `error` | `string` | Why the records failed to load, shown in a danger `Alert` with Try again in place of the table. |
| `saving` | `boolean` | The save is in flight: the form locks and Save spins. |
| `importable` | `boolean` | Shows Import zone file beside Add record in the Records heading. |
| `createDisabledReason` | `string` | Why Add record is unavailable; set, Add record (heading and empty state) stays focusable, disabled, with this text as its reason. |
| `editDisabledReason` | `string` | Why editing a record is unavailable; set, Edit in the row menu is disabled with this text as its reason. |
| `v-model:tab` | `'main-settings' \| 'records'` | The open tab. |

| Event | Payload | When |
| --- | --- | --- |
| `submit` | `(event, values)` | Save with a valid draft; `values` is name, domain, DNSSEC and Active. |
| `discard` | `(event)` | Discard; the draft is already back to `zone`. |
| `create` | `(event)` | Add record, in the heading or the empty state. |
| `import` | `(event)` | Import zone file, in the heading or the empty state. |
| `refresh` | `(event)` | Refresh. |
| `retry` | `(event)` | Try again in the error alert. |
| `row-action` | `(event, { value, record })` | Edit or Delete in a row menu. |

To go live, render the page from a route that owns the requests and pass what they return:

```vue
<script setup lang="ts">
  import { ref } from 'vue'
  import DetailDnsZone, { type DnsZoneDetailSettings } from './detail-dns-zone.vue'

  const { zone, update } = useZone()
  const { data: records, pending, error, refresh } = useZoneRecords()
  const loadError = "Could not load the records. Check your connection and retry."
  const saving = ref(false)

  const save = async (_event: Event, values: DnsZoneDetailSettings) => {
    saving.value = true
    try {
      await update(values)
    } finally {
      saving.value = false
    }
  }
</script>

<template>
  <DetailDnsZone
    v-if="zone"
    :zone="zone"
    :records="records ?? []"
    :loading="pending"
    :error="error ? loadError : ''"
    :saving="saving"
    @submit="save"
    @refresh="refresh"
    @retry="refresh"
  />
</template>
```

Then delete `sample.ts` and its import.
