<script setup>
  import ButtonGroup from '@aziontech/ui/button-group'

  const items = [
    { id: 'refresh', label: 'Refresh', icon: 'az az-refresh' },
    { id: 'filter', label: 'Filter', icon: 'az az-filter' },
    { id: 'download', label: 'Download', icon: 'az az-download' }
  ]
</script>

<template>
  <ButtonGroup
    :items="items"
    variant="outline"
    size="medium"
    aria-label="Table actions"
  />
</template>
