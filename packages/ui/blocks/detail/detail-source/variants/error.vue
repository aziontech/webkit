<script setup lang="ts">
  import DetailSource from '../detail-source.vue'
  import { sampleSourceName } from '../sample'
</script>

<template>
  <DetailSource
    error="The files could not load. Check your connection and retry."
    :name="sampleSourceName"
  />
</template>
