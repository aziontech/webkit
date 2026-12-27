<script setup lang="ts">
  import CustomPagesPage from '../parts/custom-pages-page.vue'
  import { sampleConnectors, sampleCustomPages } from '../sample'
</script>

<template>
  <CustomPagesPage
    :default-pages="sampleCustomPages"
    :default-connectors="sampleConnectors"
  />
</template>
