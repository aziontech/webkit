<script setup lang="ts">
  import EditFunction from '../edit-function.vue'
  import { sampleService } from '../sample'

  const eventsHref = `/real-time-events?${new URLSearchParams({ function: sampleService.name, period: '15m' })}`
</script>

<template>
  <EditFunction
    :service="sampleService"
    :events-href="eventsHref"
  />
</template>
