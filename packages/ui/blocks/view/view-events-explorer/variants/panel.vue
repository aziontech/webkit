<script setup lang="ts">
  import type { DockedPanelSide } from '@aziontech/ui/docked-panel'
  import { ref, useTemplateRef } from 'vue'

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

  const panel = useTemplateRef('panel')
  const open = ref(true)
  const dock = ref<EventsPanelDock>({ pinned: true, side })
  const chart = ref<boolean>()
  const eventsHref = `/real-time-events?${new URLSearchParams({ workload: 'storefront', period: '15m' })}`
  const filters = ref<EventsExplorerFilters>({ period: ['15m'], workload: ['storefront'] })
</script>

<template>
  <SampleConsole
    data-block="view/view-events-explorer"
    @events="panel?.toggle()"
  >
    <EventsPanel
      ref="panel"
      v-model:open="open"
      v-model:dock="dock"
      v-model:chart-open="chart"
      v-slot="{ chartOpen }"
      :events-href="eventsHref"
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
