<script setup>
  import Button from '@aziontech/ui/button'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import { reactive } from 'vue'

  const columns = reactive({ status: true, region: true, updated: false })

  const onSelect = (event, value) => {
    if (value in columns) columns[value] = !columns[value]
  }
</script>

<template>
  <DropdownMenu @select="onSelect">
    <DropdownMenu.Trigger>
      <Button
        variant="secondary"
        icon="az az-sliders-horizontal"
        label="Columns"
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
  </DropdownMenu>
</template>
