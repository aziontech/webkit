<script setup lang="ts">
  import { computed } from 'vue'

  import DashboardAnalytics, {
    type AnalyticsDashboardProps
  } from '../blocks/dashboard-analytics.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'
  import { useShownPeriod } from '../lib/observe'
  import { analyticsFor } from '../lib/observe-periods'

  const { state, clear } = useDemoState()
  const { period, shown, loading: refetching } = useShownPeriod('24h')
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
  const data = computed<AnalyticsDashboardProps>(() =>
    state.value === 'empty' ? noTraffic : analyticsFor(shown.value)
  )
</script>

<template>
  <DashboardAnalytics
    v-bind="data"
    v-model:period="period"
    :loading="loading"
    :refetching="refetching"
    :error="error"
    @retry="refresh(clear)"
  />
</template>
