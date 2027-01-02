<script setup>
  import Field from '@aziontech/ui/field'
  import Slider from '@aziontech/ui/slider'
  import { ref } from 'vue'

  const value = ref(3)
</script>

<template>
  <Field class="w-full max-w-(--container-xs)">
    <div class="flex items-center justify-between gap-(--spacing-xs)">
      <Field.Label>Replicas</Field.Label>
      <span
        class="text-body-sm text-(--text-default) tabular-nums"
        aria-hidden="true"
        ><bdi>{{ value }}</bdi></span
      >
    </div>
    <Slider
      v-model="value"
      :min="1"
      :max="5"
      :step="1"
      ticks
      :reference-values="[1, 2, 3, 4, 5]"
    />
    <Field.Description>Each replica runs one copy of the application.</Field.Description>
  </Field>
</template>
