<script setup lang="ts">
  import { computed } from 'vue'

  import DashboardAlerts, { type AlertsDashboardProps } from '../blocks/dashboard-alerts.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'

  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value ? 'The server did not answer.' : ''
  )

  const noAlerts: AlertsDashboardProps = {
    kpis: {},
    periods: [],
    series: [],
    openByLevel: [],
    types: [],
    entities: [],
    alerts: []
  }
  const data = computed<AlertsDashboardProps>(() => (state.value === 'empty' ? noAlerts : {}))
</script>

<template>
  <DashboardAlerts
    v-bind="data"
    :loading="loading"
    :error="error"
    @retry="refresh(clear)"
  />
</template>
