<script setup lang="ts">
  import { onBeforeUnmount, ref } from 'vue'

  import { useEventQuery } from '../composables/use-event-query'
  import { useEventQueryRange } from '../composables/use-event-query-range'
  import { useSavedQueries } from '../composables/use-saved-queries'
  import QueryToolbar from '../parts/query-toolbar.vue'
  import { sampleCategories, sampleEvents, sampleFields, sampleNow } from '../sample'
  import ViewEventsExplorer from '../view-events-explorer.vue'

  const timeZone = ref('UTC')
  const refreshInterval = ref(300)
  const timeRange = useEventQueryRange()
  const eventQuery = useEventQuery(timeRange)
  const savedQueries = useSavedQueries(eventQuery)
  const { filters, page, matchesAppliedQuery } = eventQuery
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
  <ViewEventsExplorer
    v-model:filters="filters"
    v-model:page="page"
    :events="sampleEvents"
    :fields="sampleFields"
    :categories="sampleCategories"
    :now="sampleNow"
    :match="matchesAppliedQuery"
    :time-zone="timeZone"
    :loading="loading"
  >
    <template #toolbar="{ exportCsv, exportDisabled }">
      <QueryToolbar
        v-model:time-zone="timeZone"
        v-model:refresh-interval="refreshInterval"
        :time-range="timeRange"
        :event-query="eventQuery"
        :saved-queries="savedQueries"
        :loading="loading"
        :export-disabled="exportDisabled"
        @refresh="refresh"
        @export="exportCsv"
      />
    </template>
  </ViewEventsExplorer>
</template>
