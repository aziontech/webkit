<script setup lang="ts">
  import DataStreamPage from '../parts/data-stream-page.vue'
  import { sampleDataStream, sampleEventsHref } from '../sample'
</script>

<template>
  <DataStreamPage
    :stream="sampleDataStream"
    :events-href="sampleEventsHref('stream', sampleDataStream.name)"
  />
</template>
