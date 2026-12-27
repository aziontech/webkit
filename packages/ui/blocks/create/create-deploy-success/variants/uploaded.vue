<script setup lang="ts">
  import CreateDeploySuccess from '../create-deploy-success.vue'
  import { sampleNextSteps, sampleUploadedDeployment, sampleUploadedResources } from '../sample'
</script>

<template>
  <CreateDeploySuccess
    :deployment="sampleUploadedDeployment"
    :resources="sampleUploadedResources"
    :next-steps="sampleNextSteps"
  />
</template>
