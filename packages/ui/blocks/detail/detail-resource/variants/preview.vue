<script setup lang="ts">
  import DetailResource from '../detail-resource.vue'
  import { sampleResource } from '../sample'
</script>

<template>
  <DetailResource
    :resource="sampleResource"
    events-href="/real-time-events?workload=web-app&period=15m"
  />
</template>
