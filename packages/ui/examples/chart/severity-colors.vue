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
  const levels = [
    {
      id: 'critical',
      name: 'Critical',
      color: 'severity-critical',
      values: [4, 6, 3, 12, 18, 9, 5, 4, 7, 3, 2, 5]
    },
    {
      id: 'high',
      name: 'High',
      color: 'severity-high',
      values: [12, 15, 10, 22, 27, 19, 14, 12, 16, 11, 9, 13]
    },
    {
      id: 'medium',
      name: 'Medium',
      color: 'severity-medium',
      values: [20, 24, 18, 31, 40, 28, 22, 19, 25, 17, 16, 21]
    },
    {
      id: 'low',
      name: 'Low',
      color: 'severity-low',
      values: [34, 38, 30, 45, 52, 41, 36, 33, 39, 31, 29, 35]
    }
  ]
</script>

<template>
  <Chart
    :series="levels"
    :labels="labels"
    aria-label="Findings by severity"
  >
    <Chart.Grid />
    <Chart.Axis type="y" />
    <Chart.Axis type="x" />
    <Chart.Bar stacked />
    <Chart.Crosshair />
    <Chart.Tooltip />
    <Chart.Legend />
  </Chart>
</template>
