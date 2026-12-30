<script setup lang="ts">
  import DetailInvocations from '../detail-invocations.vue'
  import { sampleFunction, sampleInvocations } from '../sample'

  const eventsHref = `/real-time-events?${new URLSearchParams({ function: sampleFunction.name, period: '15m' })}`
</script>

<template>
  <DetailInvocations
    :function-detail="sampleFunction"
    :events-href="eventsHref"
    :invocations="sampleInvocations"
  />
</template>
