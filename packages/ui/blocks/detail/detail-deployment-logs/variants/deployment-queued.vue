<script setup lang="ts">
  import DeploymentPage from '../parts/deployment-page.vue'
  import { sampleDeploymentTarget, sampleStorageVersion, taylorReed } from '../sample'
</script>

<template>
  <DeploymentPage
    severity="info"
    message="Queued for the production environment of web-app. The deployment starts as soon as a runner is free."
    :author="taylorReed.name"
    :author-avatar="taylorReed.avatar"
    created-on="2026-11-10T11:58:00Z"
    :status="{ severity: 'warning', label: 'Queued' }"
    environment="Production"
    :trigger="{ label: 'CLI', icon: 'az az-code', command: 'platform deploy --auto --local' }"
    :target="sampleDeploymentTarget"
    :storage-version="sampleStorageVersion('20261105091240')"
    queued
  />
</template>
