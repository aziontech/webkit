<script setup lang="ts">
  import { onScopeDispose, ref } from 'vue'

  import { sampleConnectors } from '../sample'
  import ViewConnectors, { type ViewConnectorsRecord } from '../view-connectors.vue'

  const connectors = ref<ViewConnectorsRecord[]>(sampleConnectors)
  const deleting = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined

  const onDelete = (_event: Event, removed: ViewConnectorsRecord) => {
    deleting.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      connectors.value = connectors.value.filter((connector) => connector.id !== removed.id)
      deleting.value = false
    }, 700)
  }

  onScopeDispose(() => clearTimeout(timer))
</script>

<template>
  <ViewConnectors
    :connectors="connectors"
    :events-href="(connector) => `/real-time-events?connector=${connector.name}&period=15m`"
    :deleting="deleting"
    @delete="onDelete"
  />
</template>
