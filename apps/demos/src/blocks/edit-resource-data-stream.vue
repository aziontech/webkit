<script setup lang="ts">
  import { sampleDataStream, sampleLogsHref } from './edit-resource.sample'
  import DataStreamPage from './edit-resource-data-stream-page.vue'
</script>

<template>
  <DataStreamPage
    :stream="sampleDataStream"
    :logs-href="sampleLogsHref('stream', sampleDataStream.name)"
  />
</template>
