<script setup lang="ts">
  import { inject } from 'vue'

  import ConversationHistory from '../components/ai/conversation-history/conversation-history.vue'
  import Tracker from '../components/chart/tracker/tracker.vue'
  import Trace from '../components/code/trace/trace.vue'
  import Accordion from '../components/content/accordion'
  import CardList from '../components/data/card-list/card-list.vue'
  import DataTable from '../components/data/data-table/data-table.vue'
  import FlowDiagram from '../components/data/flow-diagram/flow-diagram.vue'
  import Tree from '../components/data/tree/tree.vue'
  import Combobox from '../components/input/combobox/combobox.vue'
  import MultiSelect from '../components/input/multi-select'
  import Select from '../components/input/select'
  import SidebarMenu from '../components/navigation/sidebar-menu/sidebar-menu.vue'
  import Tabs from '../components/navigation/tabs'
  import Command from '../components/overlay/command'
  import { type RenderUpdatesState, RenderUpdatesStateKey } from './render-updates-state'

  defineProps<{
    scenario: string
  }>()

  const state = inject(RenderUpdatesStateKey) as RenderUpdatesState

  const range = (n: number) => Array.from({ length: n }, (_, i) => i)

  const folders = range(20).map((f) => ({
    id: `f${f}`,
    label: `folder-${f}`,
    children: range(49).map((c) => ({ id: `f${f}/c${c}`, label: `file-${c}` }))
  }))
  const folderIds = folders.map((folder) => folder.id)
  const days = range(1000).map((i) => ({
    id: `d${i}`,
    severity: 'success' as const,
    label: `Day ${i}`
  }))
  const cards = range(1000).map((i) => ({ id: `c${i}`, name: `Card ${i}` }))
  const spans = range(1000).map((i) => ({
    id: `s${i}`,
    parentId: i === 0 ? undefined : `s${Math.floor((i - 1) / 4)}`,
    name: `span-${i}`,
    service: i % 3 ? 'Network' : 'Compute',
    start: i,
    duration: 10 + (i % 50)
  }))
  const groups = range(10).map((g) => ({
    label: `Group ${g}`,
    items: range(100).map((i) => ({
      id: `g${g}-i${i}`,
      label: `Page ${g}.${i}`,
      href: `/page/${g}/${i}`
    }))
  }))
  const options = range(1000).map((i) => ({ value: `v${i}`, label: `Option ${i}` }))
  const rows = range(500).map((i) => ({
    id: `r${i}`,
    name: `resource-${i}`,
    owner: `owner-${i % 9}`
  }))
  const columns = [
    { accessorKey: 'name', header: 'Name' },
    { accessorKey: 'owner', header: 'Owner' }
  ]
  const base = Date.parse('2026-11-11T14:00:00')
  const conversations = range(1000).map((i) => ({
    id: `c${i}`,
    title: `Conversation ${i}`,
    updatedAt: base - i * 3_600_000
  }))
  const steps = range(200).map((i) => ({
    id: `n${i}`,
    eyebrow: 'Function',
    title: `step-${i}`,
    message: `Runs step ${i}.`
  }))
</script>

<template>
  <Tree
    v-if="scenario === 'tree'"
    v-model:selected-key="state.selectedKey"
    :items="folders"
    selectable
    :open-keys="folderIds"
    aria-label="Objects"
  />
  <div
    v-else-if="scenario === 'tracker'"
    style="width: 800px"
  >
    <Tracker
      v-model:active-index="state.activeIndex"
      :items="days"
      aria-label="Uptime"
    />
  </div>
  <CardList
    v-else-if="scenario === 'card-list'"
    v-model:selected-keys="state.selectedKeys"
    :items="cards"
    selection-mode="multiple"
  >
    <template #header="{ item }">{{ item.name }}</template>
  </CardList>
  <Trace
    v-else-if="scenario === 'trace'"
    v-model:selected-key="state.selectedKey"
    :spans="spans"
    style="width: 900px"
  />
  <SidebarMenu
    v-else-if="scenario === 'sidebar-menu'"
    :groups="groups"
    :active-id="state.selectedKey"
  />
  <Accordion
    v-else-if="scenario === 'accordion'"
    v-model="state.value"
    type="single"
    collapsible
  >
    <Accordion.Item
      v-for="i in range(200)"
      :key="i"
      :value="`i${i}`"
    >
      <Accordion.Trigger>Question {{ i }}</Accordion.Trigger>
      <Accordion.Content>Answer {{ i }}</Accordion.Content>
    </Accordion.Item>
  </Accordion>
  <Tabs
    v-else-if="scenario === 'tabs'"
    v-model="state.value"
  >
    <Tabs.List>
      <Tabs.Trigger
        v-for="i in range(200)"
        :key="i"
        :value="`t${i}`"
        :label="`Tab ${i}`"
      />
    </Tabs.List>
  </Tabs>
  <Command
    v-else-if="scenario === 'command'"
    v-model:open="state.open"
    shortcut=""
  >
    <Command.Input placeholder="Search" />
    <Command.List>
      <Command.Group
        v-for="g in range(20)"
        :key="g"
        :label="`Group ${g}`"
      >
        <Command.Item
          v-for="i in range(50)"
          :key="i"
          :value="`g${g}-i${i}`"
          >Page {{ g }}.{{ i }}</Command.Item
        >
      </Command.Group>
    </Command.List>
  </Command>
  <DataTable
    v-else-if="scenario === 'data-table'"
    v-model:selected-keys="state.selectedKeys"
    :data="rows"
    :columns="columns"
    row-key="id"
    selectable
    aria-label="Resources"
  >
    <template #cell-name="{ value }">
      <strong>{{ value }}</strong>
    </template>
  </DataTable>
  <FlowDiagram
    v-else-if="scenario === 'flow-diagram'"
    v-model:open-keys="state.selectedKeys"
    :nodes="steps"
    orientation="vertical"
    aria-label="Pipeline"
  />
  <ConversationHistory
    v-else-if="scenario === 'conversation-history'"
    v-model="state.selectedKey"
    :items="conversations"
    now="2026-11-11T15:00:00"
  />
  <Combobox
    v-else-if="scenario === 'combobox'"
    v-model="state.value"
    :options="options"
    aria-label="Origin"
    :allow-custom="false"
  />
  <Select
    v-else-if="scenario === 'select'"
    v-model="state.value"
    v-model:open="state.open"
  >
    <Select.Trigger />
    <Select.Content>
      <Select.Item
        v-for="option in options"
        :key="option.value"
        :value="option.value"
        >{{ option.label }}</Select.Item
      >
    </Select.Content>
  </Select>
  <MultiSelect
    v-else-if="scenario === 'multi-select'"
    v-model="state.selectedKeys"
    v-model:open="state.open"
  >
    <MultiSelect.Trigger />
    <MultiSelect.Content>
      <MultiSelect.Item
        v-for="option in options"
        :key="option.value"
        :value="option.value"
        >{{ option.label }}</MultiSelect.Item
      >
    </MultiSelect.Content>
  </MultiSelect>
</template>
