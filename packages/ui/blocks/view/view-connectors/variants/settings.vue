<script setup lang="ts">
  import ConnectorForm from '../parts/connector-form.vue'
  import { sampleBuckets, sampleConnector } from '../sample'
</script>

<template>
  <ConnectorForm
    :connector="sampleConnector"
    connector-id="1742108"
    :buckets="sampleBuckets"
  />
</template>
