<script setup lang="ts">
  import { sampleApplications, sampleIntegrations } from '../sample'
  import ViewMarketplace from '../view-marketplace.vue'
</script>

<template>
  <ViewMarketplace
    :integrations="sampleIntegrations"
    :applications="sampleApplications"
    default-text="kubernetes"
  />
</template>
