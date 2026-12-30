<script setup lang="ts">
  import ConnectorForm from '../parts/connector-form.vue'
  import { sampleBuckets, sampleConnector } from '../sample'

  const eventsHref = `/real-time-events?${new URLSearchParams({ connector: sampleConnector.name, period: '15m' })}`
</script>

<template>
  <ConnectorForm
    :connector="sampleConnector"
    :events-href="eventsHref"
    connector-id="1742108"
    :buckets="sampleBuckets"
  />
</template>
