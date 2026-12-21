<script setup lang="ts">
  import { computed } from 'vue'

  import DashboardAnalytics, {
    type AnalyticsDashboardProps
  } from '../blocks/dashboard-analytics.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'

  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value ? 'The server did not answer.' : ''
  )

  const noTraffic: AnalyticsDashboardProps = {
    kpis: {},
    intervals: [],
    requestSeries: [],
    statusSeries: [],
    countries: [],
    hosts: [],
    changes: { requests: null, statusCodes: null }
  }
  const data = computed<AnalyticsDashboardProps>(() => (state.value === 'empty' ? noTraffic : {}))
</script>

<template>
  <DashboardAnalytics
    v-bind="data"
    :loading="loading"
    :error="error"
    @retry="refresh(clear)"
  />
</template>
