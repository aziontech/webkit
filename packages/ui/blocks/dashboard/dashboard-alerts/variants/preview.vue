<script setup lang="ts">
  import DashboardAlerts from '../dashboard-alerts.vue'
  import {
    sampleAlerts,
    sampleEntities,
    sampleKpis,
    sampleNow,
    sampleOpenByLevel,
    samplePeriods,
    sampleSeries,
    sampleTypes
  } from '../sample'
</script>

<template>
  <DashboardAlerts
    :kpis="sampleKpis"
    :periods="samplePeriods"
    :series="sampleSeries"
    :open-by-level="sampleOpenByLevel"
    :types="sampleTypes"
    :entities="sampleEntities"
    :alerts="sampleAlerts"
    :now="sampleNow"
  />
</template>
