<script setup lang="ts">
  import DetailSource from '../detail-source.vue'
  import { sampleSourceName } from '../sample'
</script>

<template>
  <DetailSource
    :files="[]"
    :name="sampleSourceName"
  />
</template>
