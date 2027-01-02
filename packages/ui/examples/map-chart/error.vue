<script setup>
  import MapChart from '@aziontech/ui/map-chart'
  import { ref } from 'vue'

  const regions = [
    { id: 'BR', value: 48200 },
    { id: 'US', value: 31600 },
    { id: 'DE', value: 18900 }
  ]

  const failed = ref(true)
</script>

<template>
  <MapChart
    :regions="failed ? [] : regions"
    :error="failed ? 'Could not load requests by country.' : ''"
    aria-label="Requests by country"
    @retry="failed = false"
  />
</template>
