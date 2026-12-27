<script setup lang="ts">
  import DetailEnvironment from '../detail-environment.vue'
  import { sampleEnvironmentPage } from '../sample'

  const draft = {
    deploymentPolicy: 'single_version' as const,
    ipAllowlist: ['203.0.113.0/24', '198.51.100.24', '192.0.2.0/24']
  }
</script>

<template>
  <DetailEnvironment
    v-bind="sampleEnvironmentPage"
    tab="settings"
    :draft="draft"
    save-error="The settings could not be saved. Your changes are still here; try again."
  />
</template>
