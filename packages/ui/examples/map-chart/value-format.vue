<script setup>
  import MapChart from '@aziontech/ui/map-chart'

  const regions = [
    { id: 'BR', value: 38.4 },
    { id: 'US', value: 24.1 },
    { id: 'DE', value: 12.7 },
    { id: 'IN', value: 9.3 },
    { id: 'JP', value: 6.2 },
    { id: 'AU', value: 2.9 }
  ]
</script>

<template>
  <MapChart
    :regions="regions"
    value-format="percent"
    aria-label="Share of requests by country"
  />
</template>
