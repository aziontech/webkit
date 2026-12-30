<script setup lang="ts">
  import CustomPageForm from '../parts/custom-page-form.vue'
  import { sampleConnectorOptions, sampleCustomPage } from '../sample'
</script>

<template>
  <CustomPageForm
    :custom-page="sampleCustomPage"
    :events-href="`/real-time-events?customPage=${sampleCustomPage.name}&period=15m`"
    custom-page-id="30418"
    :connectors="sampleConnectorOptions"
  />
</template>
