<script setup lang="ts">
  import CreateReleaseImpact from '../create-release-impact.vue'
  import { sampleImpact, sampleResources } from '../sample'
</script>

<template>
  <CreateReleaseImpact
    :resources="sampleResources"
    :impact="sampleImpact"
    error="The projects that deploy with these settings could not be read, so the impact is unknown. Try again, or deploy without the preview."
  />
</template>
