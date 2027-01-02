<script setup lang="ts">
  export interface SummaryFactsProps {
    /** The grid columns from sm up. */
    columns?: string
  }

  withDefaults(defineProps<SummaryFactsProps>(), {
    columns: 'sm:grid-cols-3 lg:grid-cols-6'
  })

  defineSlots<{ default(): unknown }>()
</script>

<template>
  <dl
    class="@container/band m-0 border-t border-(--border-muted) px-(--spacing-md) py-(--spacing-md) flex flex-wrap gap-x-(--spacing-lg) gap-y-(--spacing-md) sm:grid sm:gap-(--spacing-sm)"
    :class="columns"
  >
    <slot />
  </dl>
</template>
