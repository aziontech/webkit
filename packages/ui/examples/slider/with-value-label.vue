<script setup>
  import Field from '@aziontech/ui/field'
  import Slider from '@aziontech/ui/slider'
  import { computed, ref } from 'vue'

  const value = ref(25)
  const applied = ref(25)

  const level = computed(() => {
    if (value.value === 0) return 'Off'
    if (value.value <= 10) return 'Light'
    if (value.value <= 50) return 'Balanced'
    if (value.value < 100) return 'Heavy'
    return 'Every request'
  })
</script>

<template>
  <Field class="w-full max-w-(--container-xs)">
    <div class="flex items-center justify-between gap-(--spacing-xs)">
      <Field.Label>Sampling rate</Field.Label>
      <span
        class="text-body-sm text-(--text-muted) tabular-nums"
        aria-hidden="true"
        ><bdi>{{ value }}% · {{ level }}</bdi></span
      >
    </div>
    <Slider
      v-model="value"
      :min="0"
      :max="100"
      :step="5"
      unit="%"
      @change="applied = $event"
    />
    <Field.Description
      >Applied when you release the slider. Applied now: {{ applied }}%.</Field.Description
    >
  </Field>
</template>
