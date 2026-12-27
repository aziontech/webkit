<script setup lang="ts">
  import CustomPageForm from '../parts/custom-page-form.vue'
  import { sampleConnectorOptions } from '../sample'
</script>

<template>
  <CustomPageForm
    mode="create"
    :connectors="sampleConnectorOptions"
  />
</template>
