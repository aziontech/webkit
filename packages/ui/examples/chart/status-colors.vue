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
  const requests = [
    {
      id: 'allowed',
      name: 'WAF requests allowed',
      values: [1210, 1340, 1295, 1480, 1530, 1460, 1610, 1580, 1720, 1690, 1810, 1760]
    },
    {
      id: 'blocked',
      name: 'WAF requests blocked',
      color: 'danger',
      values: [320, 410, 380, 520, 470, 430, 610, 580, 540, 690, 650, 720]
    }
  ]
</script>

<template>
  <Chart
    :series="requests"
    :labels="labels"
    aria-label="Allowed and blocked requests"
  >
    <Chart.Grid />
    <Chart.Axis type="y" />
    <Chart.Axis type="x" />
    <Chart.Line />
    <Chart.Crosshair />
    <Chart.Tooltip />
    <Chart.Legend />
  </Chart>
</template>
