<script setup lang="ts">
  import CreateDeployDrawer from '../create-deploy-drawer.vue'
  import { sampleDefaultValues, sampleDeployTargets } from '../sample'
</script>

<template>
  <CreateDeployDrawer
    v-bind="sampleDeployTargets"
    :default-values="sampleDefaultValues"
    :build="{ name: 'web-app', version: 'A77SA473', elapsed: 2 }"
  />
</template>
