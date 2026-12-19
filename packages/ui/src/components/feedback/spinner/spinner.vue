<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  defineOptions({
    name: 'Spinner',
    inheritAttrs: false
  })

  export interface SpinnerProps {
    /** Accessible name; when set the spinner renders role status with this name, otherwise it stays aria-hidden. */
    ariaLabel?: string
  }

  withDefaults(defineProps<SpinnerProps>(), {
    ariaLabel: ''
  })

  const attrs = useAttrs()

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'spinner')
</script>

<template>
  <svg
    data-slot="spinner"
    class="shrink-0 animate-spin motion-reduce:transition-none motion-reduce:transform-none motion-reduce:animate-none"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    :aria-hidden="ariaLabel ? undefined : 'true'"
    :role="ariaLabel ? 'status' : undefined"
    :aria-label="ariaLabel || undefined"
    v-bind="$attrs"
    :data-testid="testId"
  >
    <circle
      cx="8"
      cy="8"
      r="6"
      stroke="currentColor"
      stroke-width="2"
      opacity="0.25"
    />
    <path
      d="M14 8a6 6 0 0 0-6-6"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
    />
  </svg>
</template>
