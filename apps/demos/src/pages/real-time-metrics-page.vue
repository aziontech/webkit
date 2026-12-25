<script setup lang="ts">
  import { ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import type { MetricsEventsFilters } from '../blocks/dashboard-analytics.metrics-figures'
  import MetricsPage from '../blocks/dashboard-analytics-metrics-page.vue'
  import { metricsEventsQuery } from '../lib/observe'

  const route = useRoute()
  const router = useRouter()
  const activeProduct = ref(String(route.query.product ?? 'applications'))
  const view = ref(String(route.query.view ?? 'overview'))

  const onViewEvents = (_event: MouseEvent, { product, period }: MetricsEventsFilters) =>
    router.push({ path: '/console/real-time-events', query: metricsEventsQuery(product, period) })
</script>

<template>
  <MetricsPage
    v-model:product="activeProduct"
    v-model:view="view"
    :filter-properties="[]"
    :custom-range="false"
    :labels="{ realTimeMetrics: 'Real-Time Metrics' }"
    @view-events="onViewEvents"
  />
</template>
