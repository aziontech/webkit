<script setup lang="ts">
  import { computed, inject, reactive, watch } from 'vue'

  import BarList from '../components/chart/bar-list/bar-list.vue'
  import Chart from '../components/chart/chart'
  import MapChart from '../components/chart/map-chart/map-chart.vue'
  import SparkChart from '../components/chart/spark-chart/spark-chart.vue'
  import LogViewer from '../components/code/log-viewer'
  import Item from '../components/content/item'
  import Timeline from '../components/content/timeline'
  import Table from '../components/data/table'
  import TransferList from '../components/data/transfer-list'
  import DocTableOfContents from '../components/docs/doc-table-of-contents/doc-table-of-contents.vue'
  import ContextMenu from '../components/navigation/context-menu'
  import DropdownMenu from '../components/navigation/dropdown-menu'
  import NavigationMenu from '../components/navigation/navigation-menu'
  import Tabs from '../components/navigation/tabs'
  import { type RenderUpdatesState, RenderUpdatesStateKey } from './render-updates-state'

  defineProps<{
    scenario: string
  }>()

  const state = inject(RenderUpdatesStateKey) as RenderUpdatesState

  const range = (n: number) => Array.from({ length: n }, (_, i) => i)
  const ids = range(1000).map((i) => `i${i}`)
  const menuItems = range(1000).map((i) => ({ value: `m${i}`, label: `Action ${i}` }))
  const bars = computed(() =>
    range(1000).map((i) => ({
      id: `b${i}`,
      name: `/path-${i}`,
      value: `b${i}` === state.value ? 5000 : 1000 - i
    }))
  )
  const sparks = range(100).map((i) => range(24).map((n) => 100 + ((n * 37 + i) % 50)))
  const liveSparks = computed(() =>
    sparks.map((values, i) => (`s${i}` === state.value ? [...values].reverse() : values))
  )
  const chartSeries = [
    { id: 'allowed', name: 'Allowed', color: 'success' as const, values: range(1000) },
    {
      id: 'blocked',
      name: 'Blocked',
      color: 'danger' as const,
      values: range(1000).map((i) => i % 37)
    }
  ]
  const chartLabels = range(1000)
  const points = range(1000).map((i) => ({
    id: `p${i}`,
    name: `City ${i}`,
    lat: -60 + ((i * 7) % 120),
    lon: -170 + ((i * 13) % 340),
    value: 100 + i
  }))
  const lines = computed(() =>
    range(1000).map((i) => ({
      id: `l${i}`,
      time: '13:47:33',
      type: 'text' as const,
      level: 'info' as const,
      message: `l${i}` === state.value ? `Line ${i} changed` : `Line ${i}`
    }))
  )
  interface TimelineEvent {
    key: string
    title: string
    severity: 'neutral' | 'danger'
  }
  const events = reactive(
    range(10).map((g) =>
      range(100).map((i): TimelineEvent => ({
        key: `e${g}.${i}`,
        title: `Event ${g}.${i}`,
        severity: 'neutral'
      }))
    )
  )
  watch(
    () => state.value,
    (next, previous) => {
      for (const group of events)
        for (const event of group)
          if (event.key === next || event.key === previous)
            event.severity = event.key === next ? 'danger' : 'neutral'
    }
  )
  const headings = range(1000).map((i) => ({ id: `h${i}`, text: `Heading ${i}`, depth: 2 }))
  const transferItems = range(1000).map((i) => ({ value: `t${i}`, label: `Item ${i}` }))
</script>

<template>
  <Table
    v-if="scenario === 'table'"
    aria-label="Resources"
  >
    <Table.Body>
      <Table.Row
        v-for="id in ids"
        :key="id"
        v-memo="[state.selectedKeys.includes(id)]"
        :selected="state.selectedKeys.includes(id)"
      >
        <Table.Cell>{{ id }}</Table.Cell>
      </Table.Row>
    </Table.Body>
  </Table>
  <Item.List v-else-if="scenario === 'item-list'">
    <Item
      v-for="id in ids"
      :key="id"
      v-memo="[]"
      :clickable="id === state.value"
    >
      <Item.Content>
        <Item.Title>{{ id }}</Item.Title>
      </Item.Content>
    </Item>
  </Item.List>
  <Timeline
    key="timeline-shared-value"
    v-else-if="scenario === 'timeline'"
    aria-label="Activity"
  >
    <Timeline.Group
      v-for="g in range(10)"
      :key="g"
      :label="`Day ${g}`"
    >
      <Timeline.Item
        v-for="i in range(100)"
        :key="i"
        :title="`Event ${g}.${i}`"
        :severity="`e${g}.${i}` === state.value ? 'danger' : 'neutral'"
      />
    </Timeline.Group>
  </Timeline>
  <Timeline
    key="timeline-events"
    v-else-if="scenario === 'timeline-events'"
    aria-label="Activity"
  >
    <Timeline.Group
      v-for="(group, g) in events"
      :key="g"
      :label="`Day ${g}`"
    >
      <Timeline.Item
        v-for="event in group"
        :key="event.key"
        :title="event.title"
        :severity="event.severity"
      />
    </Timeline.Group>
  </Timeline>
  <Tabs
    v-else-if="scenario === 'tabs-slots'"
    v-model="state.value"
  >
    <Tabs.List>
      <Tabs.Trigger
        v-for="i in range(200)"
        :key="i"
        :value="`t${i}`"
        >Tab {{ i }}</Tabs.Trigger
      >
    </Tabs.List>
  </Tabs>
  <DropdownMenu
    key="dropdown-composed"
    v-else-if="scenario === 'dropdown-menu'"
    v-model:open="state.open"
  >
    <DropdownMenu.Trigger><button type="button">Actions</button></DropdownMenu.Trigger>
    <DropdownMenu.Group
      v-for="g in range(20)"
      :key="g"
      :label="`Group ${g}`"
    >
      <DropdownMenu.Item
        v-for="i in range(50)"
        :key="i"
        :value="`m${g}-${i}`"
        :label="`Action ${g}.${i}`"
      />
    </DropdownMenu.Group>
  </DropdownMenu>
  <DropdownMenu
    key="dropdown-items"
    v-else-if="scenario === 'dropdown-menu-items'"
    v-model:open="state.open"
    :items="menuItems"
  >
    <DropdownMenu.Trigger><button type="button">Actions</button></DropdownMenu.Trigger>
  </DropdownMenu>
  <ContextMenu
    v-else-if="scenario === 'context-menu'"
    v-model:open="state.open"
    aria-label="File actions"
  >
    <ContextMenu.Trigger><div style="height: 40px">Files</div></ContextMenu.Trigger>
    <ContextMenu.Group
      v-for="g in range(20)"
      :key="g"
      :label="`Group ${g}`"
    >
      <ContextMenu.Item
        v-for="i in range(50)"
        :key="i"
        :value="`m${g}-${i}`"
        :label="`Action ${g}.${i}`"
      />
    </ContextMenu.Group>
  </ContextMenu>
  <NavigationMenu
    key="navigation-menu-hover"
    v-else-if="scenario === 'navigation-menu'"
    aria-label="Primary"
  >
    <NavigationMenu.List>
      <NavigationMenu.Item
        v-for="id in ids.slice(0, 200)"
        :key="id"
      >
        <NavigationMenu.Link
          :href="`/${id}`"
          :active="id === 'i1'"
          >{{ id }}</NavigationMenu.Link
        >
      </NavigationMenu.Item>
    </NavigationMenu.List>
  </NavigationMenu>
  <NavigationMenu
    key="navigation-menu-active"
    v-else-if="scenario === 'navigation-menu-active'"
    aria-label="Primary"
    :active-key="state.value"
  >
    <NavigationMenu.List>
      <NavigationMenu.Item
        v-for="id in ids.slice(0, 200)"
        :key="id"
        :value="id"
      >
        <NavigationMenu.Link :href="`/${id}`">{{ id }}</NavigationMenu.Link>
      </NavigationMenu.Item>
    </NavigationMenu.List>
  </NavigationMenu>
  <LogViewer
    v-else-if="scenario === 'log-viewer'"
    :lines="lines"
  >
    <LogViewer.Content />
  </LogViewer>
  <TransferList
    v-else-if="scenario === 'transfer-list'"
    :options="transferItems"
  >
    <TransferList.Source title="Available" />
    <TransferList.Controls />
    <TransferList.Target title="Selected" />
  </TransferList>
  <BarList
    v-else-if="scenario === 'bar-list'"
    :items="bars"
    sort="none"
    aria-label="Top paths"
  />
  <div
    v-else-if="scenario === 'spark-chart'"
    style="width: 400px"
  >
    <SparkChart
      v-for="(values, i) in liveSparks"
      :key="i"
      :values="values"
    />
  </div>
  <div
    v-else-if="scenario === 'chart'"
    style="width: 800px"
  >
    <Chart
      v-model:active-index="state.activeIndex"
      :series="chartSeries"
      :labels="chartLabels"
      aria-label="Requests"
    >
      <Chart.Grid />
      <Chart.Axis type="y" />
      <Chart.Axis type="x" />
      <Chart.Area :ids="['allowed']" />
      <Chart.Line :ids="['blocked']" />
      <Chart.Crosshair />
      <Chart.Tooltip />
      <Chart.Legend />
    </Chart>
  </div>
  <div
    v-else-if="scenario === 'map-chart'"
    style="width: 800px"
  >
    <MapChart
      v-model:active-key="state.selectedKey"
      :points="points"
      aria-label="Requests by city"
    />
  </div>
  <DocTableOfContents
    v-else-if="scenario === 'doc-table-of-contents'"
    :items="headings"
    :active-key="state.selectedKey"
  />
</template>
