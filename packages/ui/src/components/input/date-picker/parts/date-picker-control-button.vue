<script setup lang="ts">
  defineOptions({
    name: 'DatePickerControlButton',
    inheritAttrs: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const BUTTON_CLASS =
    'relative inline-flex min-w-6 shrink-0 items-center justify-center px-(--spacing-xs) text-label-sm text-(--text-muted) transition-colors duration-moderate-01 ease-productive-entrance ' +
    'first:rounded-s-[calc(var(--shape-control)-1px)] last:rounded-e-[calc(var(--shape-control)-1px)] ' +
    'hover:text-(--text-default) focus-ring motion-reduce:transition-none'
</script>

<template>
  <button
    v-bind="$attrs"
    type="button"
    :class="BUTTON_CLASS"
  >
    <span
      aria-hidden="true"
      data-slot="touch-target"
      class="absolute hidden inset-[min(0rem,calc(50%-22px))] pointer-coarse:block"
    />
    <slot />
  </button>
</template>
