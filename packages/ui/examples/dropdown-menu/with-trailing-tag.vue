<script setup>
  import Button from '@aziontech/ui/button'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import Tag from '@aziontech/ui/tag'
</script>

<template>
  <DropdownMenu>
    <DropdownMenu.Trigger>
      <Button
        variant="secondary"
        icon="az az-plus"
        label="Create"
      />
    </DropdownMenu.Trigger>
    <DropdownMenu.Group>
      <DropdownMenu.Item
        value="application"
        label="Application"
      />
      <DropdownMenu.Item
        value="function"
        label="Function"
      >
        <template #trailing>
          <Tag label="New" />
        </template>
      </DropdownMenu.Item>
      <DropdownMenu.Item
        value="database"
        label="SQL Database"
      >
        <template #trailing>
          <Tag
            label="Preview"
            severity="info"
          />
        </template>
      </DropdownMenu.Item>
    </DropdownMenu.Group>
  </DropdownMenu>
</template>
