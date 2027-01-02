<script setup>
  import Button from '@aziontech/ui/button'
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
    empty-title="No threats match these filters"
    empty-description="Choose another country or widen the time range."
  >
    <template #empty-actions>
      <Button
        label="Clear filters"
        variant="outline"
        size="small"
      />
    </template>
  </DonutChart>
</template>
