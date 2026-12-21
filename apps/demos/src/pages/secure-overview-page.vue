<script setup lang="ts">
  import { computed, ref } from 'vue'

  import { sampleEmptySummary } from '../blocks/dashboard-security.sample'
  import DashboardSecurity, { type SecurityPeriod } from '../blocks/dashboard-security.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'
  import { securityFigures } from '../lib/security-overview'

  const period = ref<SecurityPeriod>('24h')

  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value ? 'The server did not answer.' : ''
  )
  const figures = computed(() =>
    state.value === 'empty'
      ? {
          summary: sampleEmptySummary,
          matchedRequests: { labels: [], series: [] },
          categories: [],
          countries: [],
          sourceIps: [],
          attention: []
        }
      : loading.value || error.value
        ? {}
        : securityFigures(period.value)
  )
</script>

<template>
  <DashboardSecurity
    v-bind="figures"
    v-model:period="period"
    :loading="loading"
    :error="error"
    @retry="refresh(clear)"
  />
</template>
