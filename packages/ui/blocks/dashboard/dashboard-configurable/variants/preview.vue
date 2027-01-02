<script setup lang="ts">
  import DashboardConfigurable from '../dashboard-configurable.vue'
  import { sampleLabels, sampleSeries, sampleSources } from '../sample'
</script>

<template>
  <DashboardConfigurable
    :periods="sampleLabels"
    :series="sampleSeries"
    :sources="sampleSources"
  />
</template>
