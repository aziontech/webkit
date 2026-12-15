<script setup lang="ts">
  import DeploymentPage from '../parts/deployment-page.vue'
  import {
    johnSmith,
    sampleDeploymentFailedSteps,
    sampleDeploymentTarget,
    sampleStorageVersion
  } from '../sample'
</script>

<template>
  <DeploymentPage
    severity="danger"
    message="A rule with the same behavior is already bound to this service, so the manifest was refused. Nothing was deployed, and the service keeps serving its previous deployment."
    redeployable
    :author="johnSmith.name"
    :author-avatar="johnSmith.avatar"
    created-on="2026-11-10T11:00:00Z"
    :status="{ severity: 'danger', label: 'Error' }"
    duration="48s"
    environment="Preview"
    :trigger="{ label: 'Console', icon: 'az az-desktop', command: 'Azion Console' }"
    :target="sampleDeploymentTarget"
    :storage-version="sampleStorageVersion('20260730140211')"
    :steps="sampleDeploymentFailedSteps"
  />
</template>
