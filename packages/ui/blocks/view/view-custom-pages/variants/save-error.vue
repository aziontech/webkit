<script setup lang="ts">
  import CustomPageForm from '../parts/custom-page-form.vue'
  import { sampleConnectorOptions, sampleCustomPage } from '../sample'
</script>

<template>
  <CustomPageForm
    mode="create"
    :custom-page="{ ...sampleCustomPage, name: 'checkout-errors' }"
    :connectors="sampleConnectorOptions"
    save-error="The service did not answer. Check your connection and try again."
  />
</template>
