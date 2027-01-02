<script setup>
  import Field from '@aziontech/ui/field'
  import Slider from '@aziontech/ui/slider'
  import { computed, ref } from 'vue'

  const min = 0
  const max = 100
  const value = ref(60)
  const position = computed(() => (value.value - min) / (max - min))

  const TOOLTIP_CLASS =
    'pointer-events-none absolute bottom-[calc(100%-var(--spacing))] ' +
    'start-[calc(var(--spacing)*2_+_(100%_-_var(--spacing)*4)*var(--slider-tooltip-position))] mb-(--spacing-2xs) ' +
    '-translate-x-1/2 rounded-(--shape-control) bg-(--bg-contrast) px-(--spacing-xs) py-(--spacing-2xs) text-body-xs ' +
    'text-(--text-contrast) tabular-nums opacity-0 transition-opacity duration-fast-02 ease-productive-entrance ' +
    'motion-reduce:transition-none group-hover/value:opacity-100 group-focus-within/value:opacity-100 rtl:translate-x-1/2'
</script>

<template>
  <Field class="w-full max-w-(--container-xs)">
    <Field.Label>Cache hit target</Field.Label>
    <div class="group/value relative mt-(--spacing-lg)">
      <Slider
        v-model="value"
        :min="min"
        :max="max"
        :step="1"
        unit="%"
      />
      <span
        aria-hidden="true"
        :style="{ '--slider-tooltip-position': position }"
        :class="TOOLTIP_CLASS"
        ><bdi>{{ value }}%</bdi></span
      >
    </div>
    <Field.Description>Hover, drag or focus the slider to see the value.</Field.Description>
  </Field>
</template>
