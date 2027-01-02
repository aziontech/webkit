<script setup>
  import ColorSwatchPicker from '@aziontech/ui/color-swatch-picker'
  import { ref } from 'vue'

  const labelColor = ref('info')
  const colors = [
    { value: 'brand', label: 'Brand', color: 'var(--primary)' },
    { value: 'info', label: 'Info', color: 'var(--info-mark)' },
    { value: 'success', label: 'Success', color: 'var(--success-mark)' },
    { value: 'warning', label: 'Warning', color: 'var(--warning-mark)' },
    { value: 'danger', label: 'Danger', color: 'var(--danger-mark)' },
    { value: 'neutral', label: 'Neutral', color: 'var(--text-muted)' }
  ]
</script>

<template>
  <ColorSwatchPicker
    v-model="labelColor"
    :options="colors"
    aria-label="Label color"
  />
</template>
