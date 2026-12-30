<script setup lang="ts">
  import type { DockedPanelDock, DockedPanelSide } from '@aziontech/ui/docked-panel'
  import { ref } from 'vue'

  import EventsPanel from '../parts/events-panel.vue'
  import SampleConsole from '../parts/sample-console.vue'
  import {
    sampleCategories,
    sampleNow,
    sampleWorkloadEvents,
    sampleWorkloadFields
  } from '../sample'
  import ViewEventsExplorer, { type EventsExplorerFilters } from '../view-events-explorer.vue'

  const { side = 'bottom' } = defineProps<{ side?: DockedPanelSide }>()

  const open = ref(true)
  const dock = ref<DockedPanelDock>({ pinned: true, side })
  const filters = ref<EventsExplorerFilters>({ period: ['15m'], workload: ['storefront'] })
</script>

<template>
  <SampleConsole
    v-model:open="open"
    data-block="view/view-events-explorer"
  >
    <EventsPanel
      v-model:open="open"
      v-model:dock="dock"
      events-href="/real-time-events?workload=storefront&period=15m"
    >
      <ViewEventsExplorer
        v-model:filters="filters"
        :events="sampleWorkloadEvents"
        :fields="sampleWorkloadFields"
        :categories="sampleCategories"
        :now="sampleNow"
        contained
        paging="more"
      />
    </EventsPanel>
  </SampleConsole>
</template>
