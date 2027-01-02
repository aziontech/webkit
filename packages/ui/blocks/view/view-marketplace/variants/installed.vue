<script setup lang="ts">
  import { sampleApplications, sampleIntegrations } from '../sample'
  import ViewMarketplace from '../view-marketplace.vue'
</script>

<template>
  <ViewMarketplace
    :integrations="sampleIntegrations"
    :applications="sampleApplications"
    active-key="request-signer"
    installed-application="storefront"
  />
</template>
