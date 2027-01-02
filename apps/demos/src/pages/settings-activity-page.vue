<script setup lang="ts">
  import { computed } from 'vue'

  import { sampleEvents, sampleNow } from '../blocks/account-activity-history.sample'
  import AccountActivityHistory from '../blocks/account-activity-history.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'

  const { state, clear } = useDemoState()
  const { loading: requesting, run } = useMockRequest(600)
  const loading = computed(() => state.value === 'loading' || requesting.value)
  const error = computed(() =>
    state.value === 'error' && !requesting.value ? 'The server did not answer.' : ''
  )
  const events = computed(() =>
    ['loading', 'empty', 'error'].includes(state.value) ? [] : sampleEvents
  )

  const onRefresh = () => run(state.value === 'error' ? clear : undefined)
</script>

<template>
  <AccountActivityHistory
    :events="events"
    :now="sampleNow"
    :loading="loading"
    :error="error"
    @refresh="onRefresh"
    @retry="onRefresh"
  />
</template>
