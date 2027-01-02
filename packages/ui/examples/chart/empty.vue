<script setup>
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
    empty-title="No requests in this range"
    empty-description="Nothing reached this workload in the last hour."
  >
    <Chart.Grid />
    <Chart.Axis type="y" />
    <Chart.Axis type="x" />
    <Chart.Line />
  </Chart>
</template>
