<script setup>
  import Field from '@aziontech/ui/field'
  import Slider from '@aziontech/ui/slider'
  import { ref } from 'vue'

  const range = ref([200, 800])
</script>

<template>
  <Field class="w-full max-w-(--container-xs)">
    <div class="flex items-center justify-between gap-(--spacing-xs)">
      <Field.Label>Response time</Field.Label>
      <span
        class="text-body-sm text-(--text-default) tabular-nums"
        dir="ltr"
        aria-hidden="true"
        >{{ range[0] }}–{{ range[1] }} ms</span
      >
    </div>
    <Slider
      v-model="range"
      :min="0"
      :max="1000"
      :step="10"
      unit=" ms"
    />
    <Field.Description>Show requests that took between these two times.</Field.Description>
  </Field>
</template>
