<script setup lang="ts">
  import { sampleDataStream, sampleEventsHref } from './edit-resource.sample'
  import DataStreamPage from './edit-resource-data-stream-page.vue'
</script>

<template>
  <DataStreamPage
    :stream="sampleDataStream"
    :events-href="sampleEventsHref('stream', sampleDataStream.name)"
  />
</template>
