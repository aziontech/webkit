<script setup>
  import GaugeChart from '@aziontech/ui/gauge-chart'
</script>

<template>
  <GaugeChart
    :value="null"
    label="Cache hit ratio"
    empty-description="No request reached this application in the last hour."
  />
</template>
