<script setup lang="ts">
  import { computed } from 'vue'

  const props = withDefaults(
    defineProps<{
      /** Share of the limit already used, from 0 to 100. */
      value?: number
      /** Marks the limit as close to full; the ring takes the warning colour. */
      near?: boolean
    }>(),
    { value: 0, near: false }
  )

  const RADIUS = 14
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS

  const dashOffset = computed(
    () => CIRCUMFERENCE * (1 - Math.min(100, Math.max(0, props.value)) / 100)
  )
</script>

<template>
  <span
    :data-near="near ? '' : undefined"
    data-testid="usage-gauge"
    class="group flex size-4 shrink-0"
    aria-hidden="true"
  >
    <svg
      viewBox="0 0 32 32"
      class="size-full -rotate-90 rtl:-scale-x-100"
    >
      <circle
        cx="16"
        cy="16"
        :r="RADIUS"
        fill="none"
        stroke-width="4"
        class="stroke-(--border-default) group-data-[near]:stroke-(--warning)"
      />
      <circle
        cx="16"
        cy="16"
        :r="RADIUS"
        fill="none"
        stroke-width="4"
        stroke-linecap="round"
        :stroke-dasharray="CIRCUMFERENCE"
        :stroke-dashoffset="dashOffset"
        class="stroke-(--text-muted) transition-[stroke-dashoffset] duration-moderate-02 ease-productive-entrance group-data-[near]:stroke-(--warning-foreground) motion-reduce:transition-none"
      />
    </svg>
  </span>
</template>
