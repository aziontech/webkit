<script setup lang="ts">
  import { ref } from 'vue'

  import CreateReleaseImpact from '../create-release-impact.vue'
  import { sampleResourceOptions } from '../sample'

  const resource = ref('web-app')
</script>

<template>
  <CreateReleaseImpact
    v-model:resource="resource"
    :resource-options="sampleResourceOptions"
  />
</template>
