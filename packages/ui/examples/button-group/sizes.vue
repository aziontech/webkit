<script setup>
  import ButtonGroup from '@aziontech/ui/button-group'

  const items = [
    { id: 'copy', label: 'Copy code', icon: 'az az-copy' },
    { id: 'download', label: 'Download', icon: 'az az-download' }
  ]
</script>

<template>
  <div class="flex flex-col items-start gap-(--spacing-md)">
    <ButtonGroup
      :items="items"
      size="small"
      aria-label="Small toolbar"
    />
    <ButtonGroup
      :items="items"
      size="medium"
      aria-label="Medium toolbar"
    />
    <ButtonGroup
      :items="items"
      size="large"
      aria-label="Large toolbar"
    />
  </div>
</template>
