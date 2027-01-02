<script setup lang="ts">
  import CreateReleaseImpact from '../create-release-impact.vue'
  import { sampleImpact, sampleResources } from '../sample'
</script>

<template>
  <CreateReleaseImpact
    :resources="sampleResources"
    :impact="sampleImpact"
  />
</template>
