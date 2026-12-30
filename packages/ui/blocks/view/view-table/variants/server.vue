<script setup lang="ts">
  import { sampleExportAll, sampleFetch } from '../lib/sample-fetch'
  import { sampleResources } from '../sample'
  import ViewTable from '../view-table.vue'

  const fetchPage = sampleFetch(sampleResources)
  const exportAll = sampleExportAll(sampleResources)

  const eventsHref = (row: { name: string }) =>
    `/real-time-events?${new URLSearchParams({ resource: row.name, period: '15m' })}`
</script>

<template>
  <ViewTable
    :fetch="fetchPage"
    :events-href="eventsHref"
    :export-all="exportAll"
  />
</template>
