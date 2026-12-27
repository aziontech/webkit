<script setup lang="ts">
  import DetailSource from '../detail-source.vue'
  import { sampleSourceFiles, sampleSourceName } from '../sample'
</script>

<template>
  <DetailSource
    :files="sampleSourceFiles"
    :name="sampleSourceName"
  />
</template>
