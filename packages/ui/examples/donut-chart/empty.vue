<script setup>
  import DonutChart from '@aziontech/ui/donut-chart'

  const series = [
    {
      id: 'none',
      name: 'Blocked threats',
      values: [0]
    }
  ]
</script>

<template>
  <DonutChart
    :series="series"
    aria-label="Top WAF threat requests by country"
    empty-title="No threats in this range"
    empty-description="Nothing was blocked in the last 24 hours."
  />
</template>
