<script setup lang="ts">
  import CustomPageForm from '../parts/custom-page-form.vue'
  import { sampleConnectorOptions, sampleCustomPage } from '../sample'

  const logsHref = `/real-time-events?${new URLSearchParams({ customPage: sampleCustomPage.name, period: '15m' })}`
</script>

<template>
  <CustomPageForm
    :custom-page="sampleCustomPage"
    :logs-href="logsHref"
    custom-page-id="30418"
    :connectors="sampleConnectorOptions"
  />
</template>
