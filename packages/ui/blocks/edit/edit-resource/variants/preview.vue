<script setup lang="ts">
  import EditResource from '../edit-resource.vue'
  import { sampleProject } from '../sample'
</script>

<template>
  <EditResource
    :resource="sampleProject"
    domain="web-app-y6u7i8.example.com"
    :events-href="`/real-time-events?workload=${sampleProject.name}&period=15m`"
  />
</template>
