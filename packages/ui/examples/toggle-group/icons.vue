<script setup>
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { ref } from 'vue'

  const speed = ref('standard')

  const speeds = [
    { label: 'Standard', value: 'standard' },
    { label: 'Fast', value: 'fast', icon: 'az az-bolt' }
  ]
</script>

<template>
  <ToggleGroup
    v-model="speed"
    :options="speeds"
    size="medium"
    aria-label="Response speed"
  />
</template>
