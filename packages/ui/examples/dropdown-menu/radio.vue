<script setup>
  import Button from '@aziontech/ui/button'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import { ref } from 'vue'

  const density = ref('comfortable')

  const onSelect = (event, value) => {
    density.value = String(value)
  }
</script>

<template>
  <DropdownMenu @select="onSelect">
    <DropdownMenu.Trigger>
      <Button
        variant="secondary"
        icon="az az-layout-grid"
        label="Density"
      />
    </DropdownMenu.Trigger>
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
