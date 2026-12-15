<script setup lang="ts">
  import { ref } from 'vue'

  import { sampleCategories, sampleEvents, sampleFields, sampleNow } from '../sample'
  import ViewEventsExplorer, { type EventsExplorerFilters } from '../view-events-explorer.vue'

  const filters = ref<EventsExplorerFilters>({
    period: ['24h'],
    source: ['security', 'access'],
    level: ['Error']
  })
</script>

<template>
  <ViewEventsExplorer
    v-model:filters="filters"
    :events="sampleEvents"
    :fields="sampleFields"
    :categories="sampleCategories"
    :now="sampleNow"
  />
</template>
