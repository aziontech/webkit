<script setup lang="ts">
  import type { DockedPanelSide } from '@aziontech/ui/docked-panel'
  import { ref } from 'vue'

  import EventsPanel, { type EventsPanelDock } from '../parts/events-panel.vue'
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
  const dock = ref<EventsPanelDock>({ pinned: true, side })
  const chart = ref<boolean>()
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
      v-model:chart-open="chart"
      v-slot="{ chartOpen }"
      events-href="/real-time-events?workload=storefront&period=15m"
    >
      <ViewEventsExplorer
        v-model:filters="filters"
        :chart-open="chartOpen"
        :events="sampleWorkloadEvents"
        :fields="sampleWorkloadFields"
        :categories="sampleCategories"
        :now="sampleNow"
        contained
        paging="more"
        @update:chart-open="chart = $event"
      />
    </EventsPanel>
  </SampleConsole>
</template>
