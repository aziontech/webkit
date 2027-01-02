<script setup lang="ts">
  import DetailDeploymentLogs from '../detail-deployment-logs.vue'
  import { sampleSteps } from '../sample'
</script>

<template>
  <DetailDeploymentLogs :steps="sampleSteps" />
</template>
