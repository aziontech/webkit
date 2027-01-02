<script setup lang="ts">
  import InstallIntegrationPage from '../parts/install-integration-page.vue'
  import {
    sampleAccount,
    sampleIntegration,
    sampleIntegrationService,
    sampleIntegrationSettings
  } from '../sample'
</script>

<template>
  <InstallIntegrationPage
    :template="sampleIntegration"
    :service="sampleIntegrationService"
    :settings="sampleIntegrationSettings"
    :account="sampleAccount"
  />
</template>
