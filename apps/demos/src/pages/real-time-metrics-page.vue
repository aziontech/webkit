<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import { ANALYTICS_COPY } from '../blocks/dashboard-analytics.analytics-copy'
  import type { MetricsEventsFilters } from '../blocks/dashboard-analytics.metrics-figures'
  import {
    sampleMetricPeriods,
    sampleMetricsData
  } from '../blocks/dashboard-analytics.sample-metrics'
  import MetricsPage from '../blocks/dashboard-analytics-metrics-page.vue'
  import { metricsEventsQuery } from '../lib/observe'
  import { viewEvents } from '../lib/panels'

  const route = useRoute()
  const router = useRouter()
  const activeProduct = ref(String(route.query.product ?? 'applications'))
  const view = ref(String(route.query.view ?? 'overview'))
  const period = ref('24h')
  const periods = sampleMetricPeriods(ANALYTICS_COPY)
  const data = computed(() => sampleMetricsData(ANALYTICS_COPY, activeProduct.value, period.value))

  const onViewEvents = (_event: MouseEvent, { product, period: shown }: MetricsEventsFilters) =>
    viewEvents(router, metricsEventsQuery(product, shown))
</script>

<template>
  <MetricsPage
    v-model:product="activeProduct"
    v-model:view="view"
    v-model:period="period"
    :periods="periods"
    :data="data"
    :filter-properties="[]"
    :custom-range="false"
    :labels="{ realTimeMetrics: 'Real-Time Metrics' }"
    @view-events="onViewEvents"
  />
</template>
