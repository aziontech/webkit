<script setup lang="ts">
  import { ref } from 'vue'

  import CreateReleaseImpact from '../create-release-impact.vue'
  import { sampleImpact, sampleResourceOptions, sampleResources } from '../sample'

  const resource = ref('web-app')
</script>

<template>
  <CreateReleaseImpact
    v-model:resource="resource"
    :resources="sampleResources"
    :impact="sampleImpact"
    :resource-options="sampleResourceOptions"
  />
</template>
