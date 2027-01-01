<script setup lang="ts">
  import EditFunction from '../edit-function.vue'
  import { sampleService } from '../sample'

  const logsHref = `/real-time-events?${new URLSearchParams({ function: sampleService.name, period: '15m' })}`
  const metricsHref = `/real-time-metrics?${new URLSearchParams({ product: 'functions', function: sampleService.name })}`
</script>

<template>
  <EditFunction
    :service="sampleService"
    :logs-href="logsHref"
    :metrics-href="metricsHref"
  />
</template>
