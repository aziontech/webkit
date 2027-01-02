<script setup>
  import ResourceActions from '@aziontech/ui/resource-actions'

  const items = [
    { value: 'edit', label: 'Edit', icon: 'az az-pencil' },
    { value: 'delete', label: 'Delete', icon: 'az az-trash', severity: 'danger' }
  ]
</script>

<template>
  <div class="flex flex-wrap items-center gap-(--spacing-md)">
    <ResourceActions
      size="small"
      name="shop.example.com"
      :items="items"
    />
    <ResourceActions
      size="medium"
      label="Domain actions"
      :items="items"
    />
  </div>
</template>
