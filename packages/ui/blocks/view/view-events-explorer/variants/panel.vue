<script setup lang="ts">
  import type { DockedPanelPlacement, DockedPanelSide } from '@aziontech/ui/docked-panel'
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
  const placement = ref<DockedPanelPlacement>({ pinned: true, side })
  const filters = ref<EventsExplorerFilters>({ period: ['24h'], workload: ['storefront'] })
</script>

<template>
  <SampleConsole
    v-model:open="open"
    data-block="view/view-events-explorer"
  >
    <EventsPanel
      v-model:open="open"
      v-model:placement="placement"
      events-href="/real-time-events?workload=storefront"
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
