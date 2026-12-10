<script setup lang="ts">
  import { sampleExportAll, sampleFetch } from '../lib/sample-fetch'
  import { sampleResources } from '../sample'
  import ViewTable from '../view-table.vue'

  const fetchPage = sampleFetch(sampleResources)
  const exportAll = sampleExportAll(sampleResources)
</script>

<template>
  <ViewTable
    :fetch="fetchPage"
    :export-all="exportAll"
    :filterable-keys="['name', 'owner', 'status']"
  />
</template>
