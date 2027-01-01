<script setup lang="ts">
  import DetailResource from '../detail-resource.vue'
  import { sampleResource } from '../sample'
</script>

<template>
  <DetailResource
    :resource="sampleResource"
    logs-href="/real-time-events?workload=web-app&period=15m"
    metrics-href="/real-time-metrics?product=applications&workload=web-app"
  />
</template>
