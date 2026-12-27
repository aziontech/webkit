<script setup lang="ts">
  import DetailVersion from '../detail-version.vue'
  import { sampleEarlierSettings, sampleVersionPage } from '../sample'
</script>

<template>
  <DetailVersion
    v-bind="sampleVersionPage"
    version-id="AK7D0ZX4"
    :settings="sampleEarlierSettings"
    history-open
  />
</template>
