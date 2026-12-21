<script setup lang="ts">
  import { computed, ref } from 'vue'

  import EventsExplorer from '../blocks/view-events-explorer.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'

  const selectedKey = ref('')

  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value
      ? 'The events could not load. The server did not answer.'
      : ''
  )
  const events = computed(() => (state.value === 'empty' ? [] : undefined))
</script>

<template>
  <EventsExplorer
    v-model:selected-key="selectedKey"
    :events="events"
    :loading="loading"
    :error="error"
    @refresh="refresh(clear)"
    @retry="refresh(clear)"
  />
</template>
