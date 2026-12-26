<script setup>
  import Field from '@aziontech/ui/field'
  import Slider from '@aziontech/ui/slider'
  import { computed, ref } from 'vue'

  const min = 0
  const max = 500
  const range = ref([100, 350])
  const bubbles = computed(() =>
    range.value.map((value, index) => ({
      key: index === 0 ? 'start' : 'end',
      value,
      position: (value - min) / (max - min)
    }))
  )

  const TOOLTIP_CLASS =
    'pointer-events-none absolute bottom-[calc(100%-var(--spacing))] ' +
    'start-[calc(var(--spacing)*2_+_(100%_-_var(--spacing)*4)*var(--slider-tooltip-position))] mb-(--spacing-2xs) ' +
    '-translate-x-1/2 rounded-(--shape-control) bg-(--bg-contrast) px-(--spacing-xs) py-(--spacing-2xs) text-body-xs ' +
    'text-(--text-contrast) tabular-nums opacity-0 transition-opacity duration-fast-02 ease-productive-entrance ' +
    'motion-reduce:transition-none group-hover/value:opacity-100 group-focus-within/value:opacity-100 rtl:translate-x-1/2'
</script>

<template>
  <Field class="w-full max-w-(--container-xs)">
    <Field.Label>Monthly budget</Field.Label>
    <div class="group/value relative mt-(--spacing-lg)">
      <Slider
        v-model="range"
        :min="min"
        :max="max"
        :step="10"
        unit=" USD"
      />
      <span
        v-for="bubble in bubbles"
        :key="bubble.key"
        aria-hidden="true"
        :style="{ '--slider-tooltip-position': bubble.position }"
        :class="TOOLTIP_CLASS"
        ><bdi>${{ bubble.value }}</bdi></span
      >
    </div>
    <Field.Description>Hover, drag or focus a thumb to see both ends.</Field.Description>
  </Field>
</template>
