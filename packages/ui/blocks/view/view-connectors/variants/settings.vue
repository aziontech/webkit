<script setup lang="ts">
  import ConnectorForm from '../parts/connector-form.vue'
  import { sampleBuckets, sampleConnector } from '../sample'
</script>

<template>
  <ConnectorForm
    :connector="sampleConnector"
    :events-href="`/real-time-events?connector=${sampleConnector.name}&period=15m`"
    connector-id="1742108"
    :buckets="sampleBuckets"
  />
</template>
