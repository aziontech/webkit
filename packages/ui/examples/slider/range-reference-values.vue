<script setup>
  import Field from '@aziontech/ui/field'
  import Slider from '@aziontech/ui/slider'
  import { ref } from 'vue'

  const range = ref([25, 75])
</script>

<template>
  <Field class="w-full max-w-(--container-xs)">
    <div class="flex items-center justify-between gap-(--spacing-xs)">
      <Field.Label>CPU target</Field.Label>
      <span
        class="text-body-sm text-(--text-default) tabular-nums"
        dir="ltr"
        aria-hidden="true"
        >{{ range[0] }}–{{ range[1] }}%</span
      >
    </div>
    <Slider
      v-model="range"
      :min="0"
      :max="100"
      :step="5"
      :reference-values="[0, 25, 50, 75, 100]"
      unit="%"
      start-aria-label="Scale in below"
      end-aria-label="Scale out above"
    />
    <Field.Description>Add instances above the band and remove them below it.</Field.Description>
  </Field>
</template>
