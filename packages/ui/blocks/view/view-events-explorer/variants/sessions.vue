<script setup lang="ts">
  import { onBeforeUnmount, ref } from 'vue'

  import { useInvestigationSessions } from '../composables/use-investigation-sessions'
  import InvestigationTabs from '../parts/investigation-tabs.vue'
  import {
    sampleCategories,
    sampleEvents,
    sampleFields,
    sampleInvestigations,
    sampleNow
  } from '../sample'
  import ViewEventsExplorer from '../view-events-explorer.vue'

  const investigations = useInvestigationSessions({
    sessions: sampleInvestigations,
    active: 's2'
  })
  const { activeSession, filters, search } = investigations
  const loading = ref(false)
  let refreshTimer: ReturnType<typeof setTimeout> | undefined
  const refresh = () => {
    if (loading.value) return
    loading.value = true
    refreshTimer = setTimeout(() => (loading.value = false), 700)
  }
  onBeforeUnmount(() => clearTimeout(refreshTimer))
</script>

<template>
  <div
    data-block="view/view-events-explorer"
    data-layout-fill
    class="flex h-dvh min-h-0 flex-col"
  >
    <InvestigationTabs
      v-model:active="activeSession"
      :sessions="investigations.sessions.value"
      :current-name="investigations.currentSession.value.name"
      :notice="investigations.notice.value"
      @create="investigations.create"
      @duplicate="investigations.duplicate"
      @close="investigations.close"
      @rename="investigations.rename"
    />
    <ViewEventsExplorer
      :key="activeSession"
      v-model:filters="filters"
      v-model:search="search"
      :events="sampleEvents"
      :fields="sampleFields"
      :categories="sampleCategories"
      :now="sampleNow"
      :loading="loading"
      class="min-h-0 flex-1"
      @refresh="refresh"
    />
  </div>
</template>
