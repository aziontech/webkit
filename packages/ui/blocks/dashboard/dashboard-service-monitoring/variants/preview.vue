<script setup lang="ts">
  import { ref } from 'vue'

  import DashboardServiceMonitoring, {
    type ServiceMonitoringWindow
  } from '../dashboard-service-monitoring.vue'
  import {
    sampleAlerts,
    sampleErrorRate,
    sampleLatency,
    sampleNow,
    sampleServices
  } from '../sample'

  const timeWindow = ref<ServiceMonitoringWindow>('24h')
</script>

<template>
  <DashboardServiceMonitoring
    v-model:window="timeWindow"
    :services="sampleServices"
    :latency="sampleLatency[timeWindow]"
    :error-rate="sampleErrorRate[timeWindow]"
    :alerts="sampleAlerts"
    :now="sampleNow"
  />
</template>
