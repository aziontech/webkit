<script setup lang="ts">
  import DetailSource from '../detail-source.vue'
  import { sampleSourceName } from '../sample'
</script>

<template>
  <DetailSource
    loading
    :name="sampleSourceName"
  />
</template>
