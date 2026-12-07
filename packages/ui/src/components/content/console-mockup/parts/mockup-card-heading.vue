<script setup lang="ts">
  defineOptions({ name: 'MockupCardHeading' })

  export interface ConsoleMockupCardHeadingPair {
    /** What the value is. */
    label: string
    /** The value. */
    value: string
  }

  interface Props {
    /** Name of the item the card holds. */
    title: string
    /** Values the item is summed up by, in order. */
    pairs?: ConsoleMockupCardHeadingPair[]
  }

  withDefaults(defineProps<Props>(), { pairs: () => [] })
</script>

<template>
  <span class="flex min-w-0 flex-col gap-(--spacing-2xs)">
    <span class="truncate text-label-md text-(--text-default)">{{ title }}</span>
    <span
      v-if="pairs.length"
      class="flex flex-wrap gap-x-(--spacing-xs)"
    >
      <span
        v-for="pair in pairs"
        :key="pair.label"
        class="flex gap-(--spacing-2xs)"
      >
        <span class="text-body-xs text-(--text-muted)">{{ pair.label }}</span>
        <span class="text-label-sm text-(--text-default)">{{ pair.value }}</span>
      </span>
    </span>
  </span>
</template>
