<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  import { sampleCategories, sampleNow } from '../blocks/view-events-explorer.sample'
  import ViewEventsExplorer from '../blocks/view-events-explorer.vue'
  import { useMockRequest } from '../lib/mock-request'
  import {
    type EventsNarrowing,
    eventsNarrowing,
    logEvents,
    logFields,
    withoutEventFilters
  } from '../lib/observe'
  import { eventsChart } from '../lib/panels'

  const route = useRoute()
  const router = useRouter()
  const { loading, run: refresh } = useMockRequest(600)

  const narrowing = ref<EventsNarrowing>(eventsNarrowing(route.query))
  let edited = false

  const narrow = (next: Partial<EventsNarrowing>) => {
    narrowing.value = { ...narrowing.value, ...next }
    const query = withoutEventFilters(route.query)
    if (Object.keys(query).length === Object.keys(route.query).length) return
    edited = true
    void router.replace({ path: route.path, query, hash: route.hash })
  }

  watch(
    () => route.query,
    (query) => {
      if (!edited) narrowing.value = eventsNarrowing(query)
      edited = false
    }
  )

  const part = <Key extends keyof EventsNarrowing>(key: Key) =>
    computed({
      get: () => narrowing.value[key],
      set: (value) => narrow({ [key]: value })
    })
  const filters = part('filters')
  const exclusions = part('exclusions')
  const search = part('search')
</script>

<template>
  <ViewEventsExplorer
    v-model:chart-open="eventsChart.page"
    v-model:filters="filters"
    v-model:exclusions="exclusions"
    v-model:search="search"
    :events="logEvents"
    :fields="logFields"
    :categories="sampleCategories"
    :now="sampleNow"
    :loading="loading"
    @refresh="refresh()"
    @retry="refresh()"
  />
</template>
