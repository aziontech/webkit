<script setup>
  import MapChart from '@aziontech/ui/map-chart'

  const regions = [
    { id: 'BR', value: 48200 },
    { id: 'US', value: 31600 },
    { id: 'DE', value: 18900 }
  ]
</script>

<template>
  <MapChart
    :regions="regions"
    table-view
    aria-label="Requests by country"
  />
</template>
