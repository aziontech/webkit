<script setup lang="ts">
  import { sampleDeploymentSteps } from './detail-deployment-logs.sample'
  import DeploymentPage from './detail-deployment-logs-deployment-page.vue'
</script>

<template>
  <DeploymentPage
    severity="success"
    message="Published to the production environment of web-app in 1m 1s. Live at https://web-app-mh2saq.example.com."
    live
    author="Taylor Reed"
    created-at="October 29, 2026, 11:30:58 AM"
    created-on="2026-11-03T12:00:00Z"
    :status="{ severity: 'success', label: 'Ready' }"
    duration="1m 1s"
    environment="Production"
    :trigger="{ label: 'CLI', icon: 'az az-code', command: 'platform deploy --auto --local' }"
    storage-prefix="20260722112530"
    :steps="sampleDeploymentSteps"
  />
</template>
