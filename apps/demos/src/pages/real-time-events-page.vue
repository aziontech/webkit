<script setup lang="ts">
  import { ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import { sampleCategories, sampleNow } from '../blocks/view-events-explorer.sample'
  import ViewEventsExplorer, {
    type EventsExplorerFilters
  } from '../blocks/view-events-explorer.vue'
  import { useMockRequest } from '../lib/mock-request'
  import { eventFilters, logEvents, logFields, withoutEventFilters } from '../lib/observe'
  import { eventsChart } from '../lib/panels'

  const route = useRoute()
  const router = useRouter()
  const { loading, run: refresh } = useMockRequest(600)

  const filters = ref<EventsExplorerFilters>(eventFilters(route.query))
  let edited = false

  const onFilters = (next: EventsExplorerFilters) => {
    filters.value = next
    const query = withoutEventFilters(route.query)
    if (Object.keys(query).length === Object.keys(route.query).length) return
    edited = true
    void router.replace({ path: route.path, query, hash: route.hash })
  }

  watch(
    () => route.query,
    (query) => {
      if (!edited) filters.value = eventFilters(query)
      edited = false
    }
  )
</script>

<template>
  <ViewEventsExplorer
    v-model:chart-open="eventsChart.page"
    :filters="filters"
    :events="logEvents"
    :fields="logFields"
    :categories="sampleCategories"
    :now="sampleNow"
    :loading="loading"
    @update:filters="onFilters"
    @refresh="refresh()"
    @retry="refresh()"
  />
</template>
