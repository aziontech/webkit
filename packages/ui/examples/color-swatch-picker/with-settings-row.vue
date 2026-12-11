<script setup>
  import Card from '@aziontech/ui/card'
  import ColorSwatchPicker from '@aziontech/ui/color-swatch-picker'
  import Item from '@aziontech/ui/item'
  import SettingsRow from '@aziontech/ui/settings-row'
  import { ref } from 'vue'

  const accent = ref('orange')
  const colors = [
    { value: 'orange', label: 'Orange', color: 'var(--chart-series-4)' },
    { value: 'lime', label: 'Lime', color: 'var(--chart-series-7)' },
    { value: 'teal', label: 'Teal', color: 'var(--chart-series-2)' },
    { value: 'blue', label: 'Blue', color: 'var(--chart-series-1)' },
    { value: 'violet', label: 'Violet', color: 'var(--chart-series-3)' },
    { value: 'fuchsia', label: 'Fuchsia', color: 'var(--chart-series-8)' }
  ]
</script>

<template>
  <Card
    :padded="false"
    class="w-full max-w-(--container-2xl)"
  >
    <Item.List>
      <SettingsRow
        title="Accent color"
        description="Marks the organization in the switcher and on shared pages."
      >
        <ColorSwatchPicker
          v-model="accent"
          :options="colors"
          aria-label="Accent color"
        />
      </SettingsRow>
    </Item.List>
  </Card>
</template>
