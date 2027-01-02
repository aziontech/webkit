<script setup lang="ts">
  import DashboardAnalytics from '../dashboard-analytics.vue'
  import {
    sampleChanges,
    sampleCountries,
    sampleHosts,
    sampleIntervals,
    sampleKpis,
    sampleRange,
    sampleRequestSeries,
    sampleStatusSeries
  } from '../sample'
</script>

<template>
  <DashboardAnalytics
    default-search="kubernetes"
    :kpis="sampleKpis"
    :intervals="sampleIntervals"
    :request-series="sampleRequestSeries"
    :status-series="sampleStatusSeries"
    :countries="sampleCountries"
    :hosts="sampleHosts"
    :changes="sampleChanges"
    :range="sampleRange"
  />
</template>
