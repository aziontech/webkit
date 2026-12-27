<script setup lang="ts">
  import DetailVersion from '../detail-version.vue'
  import { sampleEnvironments, sampleVersionPage } from '../sample'
</script>

<template>
  <DetailVersion
    v-bind="sampleVersionPage"
    version-id="AEO25I38"
    :environments="sampleEnvironments"
  />
</template>
