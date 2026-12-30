<script setup lang="ts">
  import CustomPageForm from '../parts/custom-page-form.vue'
  import { sampleConnectorOptions, sampleCustomPage } from '../sample'

  const eventsHref = `/real-time-events?${new URLSearchParams({ customPage: sampleCustomPage.name, period: '15m' })}`
</script>

<template>
  <CustomPageForm
    :custom-page="sampleCustomPage"
    :events-href="eventsHref"
    custom-page-id="30418"
    :connectors="sampleConnectorOptions"
  />
</template>
