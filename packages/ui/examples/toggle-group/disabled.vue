<script setup>
  import ToggleGroup from '@aziontech/ui/toggle-group'

  const options = [
    { label: 'Match all', value: 'all' },
    { label: 'Match any', value: 'any' }
  ]
</script>

<template>
  <ToggleGroup
    :options="options"
    default-value="all"
    aria-label="Filter match"
    disabled
  />
</template>
