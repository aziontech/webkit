<script setup>
  import DonutChart from '@aziontech/ui/donut-chart'
  import { ref } from 'vue'

  const series = [
    { id: 'United States', name: 'United States', values: [48210] },
    { id: 'United Kingdom', name: 'United Kingdom', values: [31620] },
    { id: 'Germany', name: 'Germany', values: [18930] }
  ]

  const failed = ref(true)
</script>

<template>
  <DonutChart
    :series="failed ? [] : series"
    :error="
      failed ? 'The analytics service did not answer. Check your connection and try again.' : ''
    "
    aria-label="Top WAF threat requests by country"
    @retry="failed = false"
  />
</template>
