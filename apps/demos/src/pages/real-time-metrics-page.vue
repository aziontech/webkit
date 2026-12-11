<script setup lang="ts">
  import { ref, watch } from 'vue'

  import {
    sampleChanges,
    sampleCountries,
    sampleHosts,
    sampleIntervals,
    sampleKpis,
    sampleRange,
    sampleRequestSeries,
    sampleStatusSeries
  } from '../blocks/dashboard-analytics.sample'
  import DashboardAnalytics from '../blocks/dashboard-analytics.vue'

  const period = ref('24h')
  const refetching = ref(false)

  watch(period, () => {
    refetching.value = true
    setTimeout(() => {
      refetching.value = false
    }, 600)
  })
</script>

<template>
  <DashboardAnalytics
    v-model:period="period"
    :kpis="sampleKpis"
    :intervals="sampleIntervals"
    :request-series="sampleRequestSeries"
    :status-series="sampleStatusSeries"
    :countries="sampleCountries"
    :hosts="sampleHosts"
    :changes="sampleChanges"
    :range="sampleRange"
    :refetching="refetching"
    :labels="{ title: 'Real-Time Metrics' }"
  />
</template>
