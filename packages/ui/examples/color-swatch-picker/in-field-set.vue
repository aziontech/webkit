<script setup>
  import ColorSwatchPicker from '@aziontech/ui/color-swatch-picker'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import { ref } from 'vue'

  const name = ref('Acme')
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
  <Field.Set class="max-w-(--container-sm)">
    <Field.Legend>Organization</Field.Legend>
    <Field.Description>Shown in the switcher and on shared pages.</Field.Description>
    <Field.Group>
      <Field>
        <Field.Label>Display name</Field.Label>
        <Input
          v-model="name"
          autocomplete="organization"
        />
      </Field>
      <Field.Set>
        <Field.Legend type="label">Accent color</Field.Legend>
        <ColorSwatchPicker
          v-model="accent"
          :options="colors"
          aria-label="Accent color"
        />
      </Field.Set>
    </Field.Group>
  </Field.Set>
</template>
