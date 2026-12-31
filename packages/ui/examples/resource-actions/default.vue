<script setup>
  import ResourceActions from '@aziontech/ui/resource-actions'

  const items = [
    { value: 'edit', label: 'Edit', icon: 'az az-pencil' },
    { value: 'duplicate', label: 'Duplicate', icon: 'az az-copy' },
    { value: 'delete', label: 'Delete', icon: 'az az-trash', severity: 'danger' }
  ]
</script>

<template>
  <ResourceActions
    name="shop.example.com"
    :items="items"
    events-href="/real-time-events?domain=shop.example.com&period=15m"
  />
</template>
