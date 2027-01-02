<script setup lang="ts">
  import AccountDeploymentSettings from '../account-deployment-settings.vue'
  import { useSampleDeploymentSettings } from '../sample-requests'

  const { page, on } = useSampleDeploymentSettings()
</script>

<template>
  <AccountDeploymentSettings
    v-bind="page"
    v-on="on"
  />
</template>
