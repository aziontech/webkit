<script setup>
  import SplitButton from '@aziontech/ui/split-button'

  const items = [
    { label: 'Export as CSV', value: 'csv' },
    { label: 'Export as JSON', value: 'json' }
  ]
</script>

<template>
  <SplitButton
    variant="outline"
    size="medium"
    label="Export"
    icon="az az-download"
    :items="items"
  />
</template>
