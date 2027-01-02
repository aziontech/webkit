<script setup lang="ts">
  import CreateDeploySuccess from '../create-deploy-success.vue'
  import { sampleDeployment, sampleNextSteps, sampleResources } from '../sample'
</script>

<template>
  <CreateDeploySuccess
    :deployment="sampleDeployment"
    :resources="sampleResources"
    :next-steps="sampleNextSteps"
  />
</template>
