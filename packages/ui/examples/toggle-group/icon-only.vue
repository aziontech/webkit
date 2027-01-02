<script setup>
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { ref } from 'vue'

  const view = ref('list')

  const views = [
    { label: 'List', value: 'list', icon: 'az az-list' },
    { label: 'Grid', value: 'grid', icon: 'az az-layout-grid' }
  ]
</script>

<template>
  <ToggleGroup
    v-model="view"
    :options="views"
    size="medium"
    aria-label="View"
    :show-labels="false"
  />
</template>
