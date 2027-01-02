<script setup>
  import Button from '@aziontech/ui/button'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import { ref } from 'vue'

  const sort = ref('updated')

  const onSelect = (event, value) => {
    sort.value = String(value)
  }
</script>

<template>
  <DropdownMenu @select="onSelect">
    <DropdownMenu.Trigger>
      <Button
        variant="secondary"
        icon="az az-sliders-horizontal"
        label="Sort by"
      />
    </DropdownMenu.Trigger>
    <DropdownMenu.Group>
      <DropdownMenu.Item
        value="name"
        label="Name"
        :selected="sort === 'name'"
      />
      <DropdownMenu.Item
        value="updated"
        label="Last updated"
        :selected="sort === 'updated'"
      />
      <DropdownMenu.Item
        value="created"
        label="Date created"
        :selected="sort === 'created'"
      />
    </DropdownMenu.Group>
  </DropdownMenu>
</template>
