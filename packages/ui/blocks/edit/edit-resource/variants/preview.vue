<script setup lang="ts">
  import EditResource from '../edit-resource.vue'
  import { sampleEventsHref, sampleProject } from '../sample'
</script>

<template>
  <EditResource
    :resource="sampleProject"
    domain="web-app-y6u7i8.example.com"
    :events-href="sampleEventsHref('workload', sampleProject.name)"
  />
</template>
