<script setup lang="ts">
  import DataStreamPage from '../parts/data-stream-page.vue'
  import { sampleDataStream } from '../sample'
</script>

<template>
  <DataStreamPage
    :stream="sampleDataStream"
    error="The endpoint did not answer within 10 seconds."
  />
</template>
