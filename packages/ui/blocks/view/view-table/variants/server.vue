<script setup lang="ts">
  import { sampleExportAll, sampleFetch } from '../lib/sample-fetch'
  import { sampleResources } from '../sample'
  import ViewTable from '../view-table.vue'

  const fetchPage = sampleFetch(sampleResources)
  const exportAll = sampleExportAll(sampleResources)

  const logsHref = (row: { name: string }) =>
    `/real-time-events?${new URLSearchParams({ resource: row.name, period: '15m' })}`
</script>

<template>
  <ViewTable
    :fetch="fetchPage"
    :logs-href="logsHref"
    :export-all="exportAll"
  />
</template>
