<script setup lang="ts">
  import CreateDeployDrawer from '../create-deploy-drawer.vue'
  import { sampleResourceDeployments, sampleResources } from '../sample'
</script>

<template>
  <CreateDeployDrawer
    :resources="sampleResources"
    :environments="sampleResourceDeployments"
    :project-groups="[]"
    :impacted="[]"
    target-label="Deployment"
    target-hint="Where this version goes live, from the deployments that use this resource. Each one keeps its own domains and Deployment Settings."
  />
</template>
