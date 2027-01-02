<script setup lang="ts">
  import CreateDeploySuccess from '../create-deploy-success.vue'
  import { sampleBoundResources, sampleDeployment, sampleNextSteps } from '../sample'
</script>

<template>
  <CreateDeploySuccess
    title="Service created"
    description="The service is live and serves an existing project."
    :deployment="sampleDeployment"
    :resources="sampleBoundResources"
    :next-steps="sampleNextSteps"
  />
</template>
