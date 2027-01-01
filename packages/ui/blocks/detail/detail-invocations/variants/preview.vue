<script setup lang="ts">
  import DetailInvocations from '../detail-invocations.vue'
  import { sampleFunction, sampleInvocations } from '../sample'

  const logsHref = `/real-time-events?${new URLSearchParams({ function: sampleFunction.name, period: '15m' })}`
  const metricsHref = `/real-time-metrics?${new URLSearchParams({ product: 'functions', function: sampleFunction.name })}`
</script>

<template>
  <DetailInvocations
    :function-detail="sampleFunction"
    :logs-href="logsHref"
    :metrics-href="metricsHref"
    :invocations="sampleInvocations"
  />
</template>
