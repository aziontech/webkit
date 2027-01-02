<script setup lang="ts">
  import EditResource from '../edit-resource.vue'
  import { sampleLogsHref, sampleMetricsHref, sampleProject } from '../sample'
</script>

<template>
  <EditResource
    :resource="sampleProject"
    domain="web-app-y6u7i8.example.com"
    :logs-href="sampleLogsHref('workload', sampleProject.name)"
    :metrics-href="sampleMetricsHref('workload', sampleProject.name)"
  />
</template>
