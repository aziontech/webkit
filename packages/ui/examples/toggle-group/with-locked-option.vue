<script setup>
  import ToggleGroup from '@aziontech/ui/toggle-group'
  import { ref } from 'vue'

  const options = [
    { label: '7 days', value: '7d' },
    { label: '30 days', value: '30d' },
    { label: '90 days', value: '90d', disabled: true, locked: true }
  ]

  const selected = ref('7d')
</script>

<template>
  <ToggleGroup
    v-model="selected"
    :options="options"
    aria-label="Log retention"
  />
</template>
