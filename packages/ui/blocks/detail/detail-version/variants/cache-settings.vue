<script setup lang="ts">
  import DetailVersion from '../detail-version.vue'
  import { sampleVersionPage } from '../sample'
</script>

<template>
  <DetailVersion
    v-bind="sampleVersionPage"
    tab="cache-settings"
  />
</template>
