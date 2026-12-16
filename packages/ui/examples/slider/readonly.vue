<script setup>
  import Field from '@aziontech/ui/field'
  import Slider from '@aziontech/ui/slider'
  import { ref } from 'vue'

  const value = ref(80)
</script>

<template>
  <Field class="w-full max-w-(--container-xs)">
    <div class="flex items-center justify-between gap-(--spacing-xs)">
      <Field.Label>Storage quota</Field.Label>
      <span
        class="text-body-sm text-(--text-default) tabular-nums"
        aria-hidden="true"
        >{{ value }} GB</span
      >
    </div>
    <Slider
      v-model="value"
      :min="0"
      :max="200"
      :step="10"
      :reference-values="[0, 100, 200]"
      unit=" GB"
      readonly
    />
    <Field.Description>Set by your plan. Contact an admin to change it.</Field.Description>
  </Field>
</template>
