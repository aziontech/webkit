<script setup lang="ts">
  import { onScopeDispose, ref } from 'vue'

  import { sampleResources } from '../sample'
  import ViewTable, { type TableViewResource } from '../view-table.vue'

  const resources = ref<TableViewResource[]>(sampleResources)
  const deleting = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const onDelete = (_event: Event, removed: TableViewResource) => {
    deleting.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      resources.value = resources.value.filter((resource) => resource.id !== removed.id)
      deleting.value = false
    }, 700)
  }

  onScopeDispose(() => clearTimeout(timer))
</script>

<template>
  <ViewTable
    :resources="resources"
    :events-href="(row) => `/real-time-events?resource=${row.name}&period=15m`"
    :deleting="deleting"
    @delete="onDelete"
  />
</template>
