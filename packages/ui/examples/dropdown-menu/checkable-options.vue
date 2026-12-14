<script setup>
  import Button from '@aziontech/ui/button'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import { reactive, ref } from 'vue'

  const columns = reactive({ status: true, region: true, updated: false })
  const density = ref('comfortable')
  const autoRefresh = ref(false)

  const onSelect = (event, value) => {
    if (value in columns) columns[value] = !columns[value]
    else if (value === 'auto-refresh') autoRefresh.value = !autoRefresh.value
    else density.value = String(value)
  }
</script>

<template>
  <DropdownMenu @select="onSelect">
    <DropdownMenu.Trigger>
      <Button
        variant="secondary"
        icon="az az-sliders-horizontal"
        label="View"
      />
    </DropdownMenu.Trigger>

    <DropdownMenu.Group label="Columns">
      <DropdownMenu.Item
        value="status"
        label="Status"
        type="checkbox"
        :selected="columns.status"
      />
      <DropdownMenu.Item
        value="region"
        label="Region"
        type="checkbox"
        :selected="columns.region"
      />
      <DropdownMenu.Item
        value="updated"
        label="Last updated"
        type="checkbox"
        :selected="columns.updated"
      />
    </DropdownMenu.Group>

    <DropdownMenu.Group>
      <DropdownMenu.Item
        value="auto-refresh"
        label="Auto-refresh"
        type="switch"
        :selected="autoRefresh"
      />
    </DropdownMenu.Group>

    <DropdownMenu.Group label="Density">
      <DropdownMenu.Item
        value="comfortable"
        label="Comfortable"
        type="radio"
        :selected="density === 'comfortable'"
      />
      <DropdownMenu.Item
        value="compact"
        label="Compact"
        type="radio"
        :selected="density === 'compact'"
      />
    </DropdownMenu.Group>
  </DropdownMenu>
</template>
