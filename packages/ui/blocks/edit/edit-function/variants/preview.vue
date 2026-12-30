<script setup lang="ts">
  import EditFunction from '../edit-function.vue'
  import { sampleService } from '../sample'
</script>

<template>
  <EditFunction
    :service="sampleService"
    :events-href="`/real-time-events?function=${sampleService.name}&period=15m`"
  />
</template>
