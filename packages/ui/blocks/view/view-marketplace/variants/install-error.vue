<script setup lang="ts">
  import { sampleApplications, sampleIntegrations } from '../sample'
  import ViewMarketplace from '../view-marketplace.vue'
</script>

<template>
  <ViewMarketplace
    :integrations="sampleIntegrations"
    :applications="sampleApplications"
    active-key="request-signer"
    default-application="checkout"
    error="The application already runs 10 functions, the most it can hold."
  />
</template>
