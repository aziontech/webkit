<script setup>
  import ResourceActions from '@aziontech/ui/resource-actions'

  const items = [
    { value: 'edit', label: 'Edit', icon: 'az az-pencil' },
    {
      value: 'delete',
      label: 'Delete',
      icon: 'az az-trash',
      severity: 'danger',
      disabled: true,
      disabledReason: 'Used by 2 applications. Remove it from them first.'
    }
  ]
</script>

<template>
  <ResourceActions
    name="origin-us-east"
    :items="items"
  />
</template>
