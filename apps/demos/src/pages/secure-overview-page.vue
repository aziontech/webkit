<script setup lang="ts">
  import { computed } from 'vue'

  import { sampleEmptySummary } from '../blocks/dashboard-security.sample'
  import DashboardSecurity from '../blocks/dashboard-security.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'

  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value ? 'The server did not answer.' : ''
  )
  const noData = computed(() =>
    state.value === 'empty'
      ? {
          summary: sampleEmptySummary,
          matchedRequests: { labels: [], series: [] },
          categories: [],
          countries: [],
          sourceIps: [],
          attention: []
        }
      : {}
  )
</script>

<template>
  <DashboardSecurity
    v-bind="noData"
    :loading="loading"
    :error="error"
    @retry="refresh(clear)"
  />
</template>
