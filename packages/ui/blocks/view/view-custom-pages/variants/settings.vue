<script setup lang="ts">
  import CustomPageForm from '../parts/custom-page-form.vue'
  import { sampleConnectorOptions, sampleCustomPage } from '../sample'
</script>

<template>
  <CustomPageForm
    :custom-page="sampleCustomPage"
    custom-page-id="30418"
    :connectors="sampleConnectorOptions"
  />
</template>
