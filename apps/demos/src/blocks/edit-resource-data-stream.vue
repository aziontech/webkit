<script setup lang="ts">
  import { sampleDataStream } from './edit-resource.sample'
  import DataStreamPage from './edit-resource-data-stream-page.vue'
</script>

<template>
  <DataStreamPage
    :stream="sampleDataStream"
    :events-href="`/real-time-events?stream=${sampleDataStream.name}&period=15m`"
  />
</template>
