<script setup lang="ts">
  import ServiceSummaryCard from '../parts/service-summary-card.vue'
  import { sampleService } from '../sample'

  const environment = defineModel<string>('environment', { default: 'Production' })
</script>

<template>
  <ServiceSummaryCard
    v-model:environment="environment"
    :service="sampleService"
    events-href="/real-time-events?service=service-01&period=15m"
  />
</template>
