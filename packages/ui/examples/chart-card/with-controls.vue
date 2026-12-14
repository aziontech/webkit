<script setup>
  import Chart from '@aziontech/ui/chart'
  import ChartCard from '@aziontech/ui/chart-card'
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import DropdownMenuRoot from '@aziontech/ui/dropdown-menu-root'
  import DropdownMenuTrigger from '@aziontech/ui/dropdown-menu-trigger'
  import Hint from '@aziontech/ui/hint'
  import IconButton from '@aziontech/ui/icon-button'
  import Tag from '@aziontech/ui/tag'
  import { computed, ref } from 'vue'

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
      values: [42, 38, 51, 47, 63, 58, 72, 69, 81, 77, 90, 86]
    }
  ]

  const QUERY = 'sum(waf_requests{attack="xss"}) by (5m)'
  const showMean = ref(false)
  const status = ref('')
  const mean = computed(() => {
    const values = series[0].values
    return Math.round(values.reduce((total, value) => total + value, 0) / values.length)
  })

  const exportCsv = () => {
    const rows = labels.map((label, index) => `${label},${series[0].values[index]}`)
    const blob = new Blob([['Time,XSS attacks', ...rows].join('\r\n')], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = Object.assign(document.createElement('a'), { href: url, download: 'xss.csv' })
    link.click()
    URL.revokeObjectURL(url)
    status.value = 'Exported xss.csv'
  }

  const onSelect = async (event, value) => {
    if (value === 'copy-query') {
      await navigator.clipboard?.writeText(QUERY).catch(() => {})
      status.value = 'Query copied'
    } else if (value === 'export-csv') exportCsv()
    else if (value === 'mean-line') showMean.value = !showMean.value
  }
</script>

<template>
  <ChartCard class="max-w-(--container-3xl)">
    <ChartCard.Header>
      <span class="inline-flex min-w-0 items-center gap-(--spacing-2xs)">
        <ChartCard.Title>Cross-site scripting threats</ChartCard.Title>
        <Hint content="Requests carrying cross-site scripting attacks against your domains." />
      </span>
      <ChartCard.Action>
        <Tag
          label="Sum"
          severity="neutral"
          icon="az az-calculator"
        />
        <Tag
          label="+12.40%"
          severity="danger"
        />
        <DropdownMenuRoot @select="onSelect">
          <DropdownMenuTrigger>
            <IconButton
              variant="outline"
              size="small"
              icon="az az-ellipsis"
              aria-label="More options"
            />
          </DropdownMenuTrigger>
          <DropdownMenuGroup>
            <DropdownMenuItem
              value="copy-query"
              label="Copy query"
            />
            <DropdownMenuItem
              value="export-csv"
              label="Download CSV"
            />
            <DropdownMenuItem
              value="mean-line"
              label="Show mean line"
              type="checkbox"
              :selected="showMean"
            />
          </DropdownMenuGroup>
        </DropdownMenuRoot>
      </ChartCard.Action>
    </ChartCard.Header>
    <ChartCard.Content>
      <Chart
        :series="series"
        :labels="labels"
      >
        <Chart.Grid />
        <Chart.Axis type="y" />
        <Chart.Axis type="x" />
        <Chart.Line />
        <Chart.Reference
          v-if="showMean"
          :value="mean"
          :label="`Mean ${mean}`"
        />
        <Chart.Crosshair />
        <Chart.Tooltip />
      </Chart>
    </ChartCard.Content>
    <ChartCard.Footer v-if="status">
      <span data-testid="with-controls-status">{{ status }}</span>
    </ChartCard.Footer>
    <span
      role="status"
      class="sr-only"
      >{{ status }}</span
    >
  </ChartCard>
</template>
