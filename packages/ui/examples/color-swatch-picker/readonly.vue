<script setup>
  import ColorSwatchPicker from '@aziontech/ui/color-swatch-picker'
  import { ref } from 'vue'

  const accent = ref('violet')
  const colors = [
    { value: 'orange', label: 'Orange', color: 'var(--chart-series-4)' },
    { value: 'teal', label: 'Teal', color: 'var(--chart-series-2)' },
    { value: 'blue', label: 'Blue', color: 'var(--chart-series-1)' },
    { value: 'violet', label: 'Violet', color: 'var(--chart-series-3)' }
  ]
</script>

<template>
  <ColorSwatchPicker
    v-model="accent"
    :options="colors"
    aria-label="Accent color"
    readonly
  />
</template>
