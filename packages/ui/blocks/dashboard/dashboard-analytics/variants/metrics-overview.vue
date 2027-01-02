<script setup lang="ts">
  import { computed, ref } from 'vue'

  import { ANALYTICS_COPY } from '../analytics-copy'
  import OverviewPage from '../parts/overview-page.vue'
  import { sampleMetricPeriods, sampleOverviewData } from '../sample-metrics'

  const period = ref('24h')
  const data = computed(() => sampleOverviewData(ANALYTICS_COPY, period.value))
  const periods = sampleMetricPeriods(ANALYTICS_COPY)
</script>

<template>
  <OverviewPage
    v-model:period="period"
    :periods="periods"
    :data="data"
  />
</template>
