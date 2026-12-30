<script setup lang="ts">
  import DetailInvocations from '../detail-invocations.vue'
  import { sampleFunction, sampleInvocations } from '../sample'
</script>

<template>
  <DetailInvocations
    :function-detail="sampleFunction"
    :events-href="`/real-time-events?function=${sampleFunction.name}&period=15m`"
    :invocations="sampleInvocations"
  />
</template>
