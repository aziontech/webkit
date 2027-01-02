<script setup lang="ts">
  import ConnectorForm from '../parts/connector-form.vue'
  import { sampleBuckets } from '../sample'
</script>

<template>
  <ConnectorForm
    mode="create"
    :buckets="sampleBuckets"
  />
</template>
