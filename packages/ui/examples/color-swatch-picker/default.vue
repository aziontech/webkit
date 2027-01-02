<script setup>
  import ColorSwatchPicker from '@aziontech/ui/color-swatch-picker'
  import { ref } from 'vue'

  const accent = ref('blue')
  const colors = [
    { value: 'orange', label: 'Orange', color: 'var(--chart-series-4)' },
    { value: 'lime', label: 'Lime', color: 'var(--chart-series-7)' },
    { value: 'teal', label: 'Teal', color: 'var(--chart-series-2)' },
    { value: 'cyan', label: 'Cyan', color: 'var(--chart-series-5)' },
    { value: 'blue', label: 'Blue', color: 'var(--chart-series-1)' },
    { value: 'indigo', label: 'Indigo', color: 'var(--chart-series-6)' },
    { value: 'violet', label: 'Violet', color: 'var(--chart-series-3)' },
    { value: 'fuchsia', label: 'Fuchsia', color: 'var(--chart-series-8)' }
  ]
</script>

<template>
  <ColorSwatchPicker
    v-model="accent"
    :options="colors"
    aria-label="Accent color"
  />
</template>
