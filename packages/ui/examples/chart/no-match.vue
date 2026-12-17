<script setup>
  import Button from '@aziontech/ui/button'
  import Chart from '@aziontech/ui/chart'

  const labels = [
    '13:05',
    '13:10',
    '13:15',
    '13:20',
    '13:25',
    '13:30',
    '13:35',
    '13:40',
    '13:45',
    '13:50',
    '13:55',
    '14:00'
  ]
  const series = [
    {
      id: 'xss',
      name: 'WAF requests XSS attacks',
      values: [null, null, null]
    }
  ]
</script>

<template>
  <Chart
    :series="series"
    :labels="labels"
    aria-label="Cross-site scripting threats"
    empty-title="No requests match these filters"
    empty-description="Choose another host or widen the time range."
  >
    <Chart.Grid />
    <Chart.Axis type="y" />
    <Chart.Axis type="x" />
    <Chart.Line />
    <template #empty-actions>
      <Button
        label="Clear filters"
        variant="outline"
        size="small"
      />
    </template>
  </Chart>
</template>
