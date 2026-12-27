<script setup lang="ts">
  import ConnectorForm from '../parts/connector-form.vue'
  import { sampleBuckets, sampleConnector } from '../sample'
</script>

<template>
  <ConnectorForm
    mode="create"
    :connector="{ ...sampleConnector, name: 'checkout-origin' }"
    :buckets="sampleBuckets"
    save-error="The service did not answer. Check your connection and try again."
  />
</template>
