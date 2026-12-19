<script setup lang="ts">
  import { sampleFetch } from '../lib/sample-fetch'
  import { sampleResources } from '../sample'
  import ViewTable from '../view-table.vue'

  const fetchPage = sampleFetch(sampleResources)
</script>

<template>
  <ViewTable :fetch="fetchPage" />
</template>
