<script setup>
  import Button from '@aziontech/ui/button'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import { reactive } from 'vue'

  const view = reactive({ 'auto-refresh': false, wrap: true })

  const onSelect = (event, value) => {
    if (value in view) view[value] = !view[value]
  }
</script>

<template>
  <DropdownMenu @select="onSelect">
    <DropdownMenu.Trigger>
      <Button
        variant="secondary"
        icon="az az-settings"
        label="Log view"
      />
    </DropdownMenu.Trigger>
    <DropdownMenu.Group>
      <DropdownMenu.Item
        value="auto-refresh"
        label="Auto-refresh"
        type="switch"
        :selected="view['auto-refresh']"
      />
      <DropdownMenu.Item
        value="wrap"
        label="Wrap lines"
        type="switch"
        :selected="view.wrap"
      />
    </DropdownMenu.Group>
  </DropdownMenu>
</template>
