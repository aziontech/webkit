<script setup lang="ts">
  import { computed } from 'vue'

  import { sampleCategories, sampleNow } from '../blocks/view-events-explorer.sample'
  import EventsExplorer from '../blocks/view-events-explorer.vue'
  import InvestigationTabs from '../blocks/view-events-explorer-investigation-tabs.vue'
  import { useDemoState } from '../lib/demo-state'
  import { useMockRequest } from '../lib/mock-request'
  import { investigations, logEvents, logFields } from '../lib/observe'
  import { eventsChart } from '../lib/panels'

  const { activeSession, currentSession, filters, notice, search, sessions } = investigations

  const { state, clear } = useDemoState()
  const { loading: refreshing, run: refresh } = useMockRequest(700)
  const loading = computed(() => state.value === 'loading' || refreshing.value)
  const error = computed(() =>
    state.value === 'error' && !refreshing.value
      ? 'The events could not load. The server did not answer.'
      : ''
  )
  const events = computed(() => (state.value === 'empty' ? [] : logEvents.value))
</script>

<template>
  <div
    data-layout-fill
    class="flex h-dvh min-h-0 flex-col"
  >
    <InvestigationTabs
      v-model:active="activeSession"
      :sessions="sessions"
      :current-name="currentSession.name"
      :notice="notice"
      @create="investigations.create"
      @duplicate="investigations.duplicate"
      @close="investigations.close"
      @rename="investigations.rename"
    />
    <EventsExplorer
      :key="activeSession"
      v-model:filters="filters"
      v-model:search="search"
      v-model:chart-open="eventsChart.page"
      :events="events"
      :fields="logFields"
      :categories="sampleCategories"
      :now="sampleNow"
      :loading="loading"
      :error="error"
      class="min-h-0 flex-1"
      @refresh="refresh(clear)"
      @retry="refresh(clear)"
    />
  </div>
</template>
