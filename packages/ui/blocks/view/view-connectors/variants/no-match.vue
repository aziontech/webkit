<script setup lang="ts">
  import { sampleConnectors } from '../sample'
  import ViewConnectors from '../view-connectors.vue'
</script>

<template>
  <ViewConnectors
    :connectors="sampleConnectors"
    default-text="kubernetes"
  />
</template>
