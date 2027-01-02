<script setup lang="ts">
  import { sampleCategories, sampleNow } from '../blocks/view-events-explorer.sample'
  import ViewEventsExplorer from '../blocks/view-events-explorer.vue'
  import EventsPanel from '../blocks/view-events-explorer-events-panel.vue'
  import { useMockRequest } from '../lib/mock-request'
  import { logEvents, logFields } from '../lib/observe'
  import { eventsChart, eventsHref, eventsView, panels, usePanelOpen } from '../lib/panels'

  const open = usePanelOpen('events')
  const { loading, run: refresh } = useMockRequest(600)
</script>

<template>
  <EventsPanel
    v-model:open="open"
    v-model:dock="panels.events.dock"
    v-model:chart-open="eventsChart.panel"
    v-slot="{ chartOpen }"
    :events-href="eventsHref"
  >
    <ViewEventsExplorer
      v-model:filters="eventsView.filters"
      v-model:exclusions="eventsView.exclusions"
      v-model:search="eventsView.search"
      v-model:selected-key="eventsView.selectedKey"
      :chart-open="chartOpen"
      contained
      paging="more"
      :events="logEvents"
      :fields="logFields"
      :categories="sampleCategories"
      :now="sampleNow"
      :loading="loading"
      @update:chart-open="eventsChart.panel = $event"
      @refresh="refresh()"
      @retry="refresh()"
    />
  </EventsPanel>
</template>
