<script setup lang="ts">
  import ConnectorForm from '../parts/connector-form.vue'
  import { sampleStorageConnector } from '../sample'
</script>

<template>
  <ConnectorForm
    :connector="sampleStorageConnector"
    connector-id="1742115"
  />
</template>
