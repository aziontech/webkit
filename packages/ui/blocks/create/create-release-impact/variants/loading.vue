<script setup lang="ts">
  import CreateReleaseImpact from '../create-release-impact.vue'
  import { sampleResources } from '../sample'
</script>

<template>
  <CreateReleaseImpact
    :resources="sampleResources"
    loading
  />
</template>
