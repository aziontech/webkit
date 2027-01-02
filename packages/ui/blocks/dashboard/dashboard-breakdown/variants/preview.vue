<script setup lang="ts">
  import DashboardBreakdown from '../dashboard-breakdown.vue'
  import {
    sampleContributors,
    sampleKpis,
    samplePeriods,
    sampleSeries,
    sampleSplit
  } from '../sample'
</script>

<template>
  <DashboardBreakdown
    :kpis="sampleKpis"
    :periods="samplePeriods"
    :series="sampleSeries"
    :split="sampleSplit"
    :contributors="sampleContributors"
  />
</template>
