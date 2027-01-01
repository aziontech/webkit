<script setup lang="ts">
  import DataStreamPage from '../parts/data-stream-page.vue'
  import { sampleDataStream, sampleLogsHref } from '../sample'
</script>

<template>
  <DataStreamPage
    :stream="sampleDataStream"
    :logs-href="sampleLogsHref('stream', sampleDataStream.name)"
  />
</template>
