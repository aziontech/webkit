<script setup lang="ts">
  import { computed, ref } from 'vue'

  import {
    sampleAlerts,
    sampleErrorRate,
    sampleLatency,
    sampleNow
  } from '../blocks/dashboard-service-monitoring.sample'
  import DashboardServiceMonitoring, {
    type ServiceMonitoringWindow
  } from '../blocks/dashboard-service-monitoring.vue'
  import { useMockRequest } from '../lib/mock-request'
  import { servicesFor } from '../lib/observe-periods'

  const timeWindow = ref<ServiceMonitoringWindow>('24h')
  const { loading, run: refresh } = useMockRequest(700)
  const services = computed(() => servicesFor(timeWindow.value))
</script>

<template>
  <DashboardServiceMonitoring
    v-model:window="timeWindow"
    :services="services"
    :latency="sampleLatency[timeWindow]"
    :error-rate="sampleErrorRate[timeWindow]"
    :alerts="sampleAlerts"
    :now="sampleNow"
    :loading="loading"
    @retry="refresh()"
  />
</template>
