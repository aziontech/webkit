<script setup lang="ts">
  import DetailVersion from '../detail-version.vue'
  import { sampleResource } from '../sample'
</script>

<template>
  <DetailVersion
    version-id="AEO25I38"
    :resource="sampleResource"
    error="Couldn't load version AEO25I38. Check your connection and retry."
  />
</template>
