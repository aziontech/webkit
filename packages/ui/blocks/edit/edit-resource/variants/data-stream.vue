<script setup lang="ts">
  import DataStreamPage from '../parts/data-stream-page.vue'
  import { sampleDataStream } from '../sample'
</script>

<template>
  <DataStreamPage :stream="sampleDataStream" />
</template>
