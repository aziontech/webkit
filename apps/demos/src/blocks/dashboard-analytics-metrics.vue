<script setup lang="ts">
  import { computed, ref } from 'vue'

  import { ANALYTICS_COPY } from './dashboard-analytics.analytics-copy'
  import { sampleMetricPeriods, sampleMetricsData, sampleMetricsFilters } from './dashboard-analytics.sample-metrics'
  import MetricsPage from './dashboard-analytics-metrics-page.vue'

  const product = ref('applications')
  const period = ref('24h')

  const data = computed(() => sampleMetricsData(ANALYTICS_COPY, product.value, period.value))
  const periods = sampleMetricPeriods(ANALYTICS_COPY)
  const filterProperties = sampleMetricsFilters(ANALYTICS_COPY)
</script>

<template>
  <MetricsPage
    v-model:product="product"
    v-model:period="period"
    :periods="periods"
    :data="data"
    :filter-properties="filterProperties"
  />
</template>
