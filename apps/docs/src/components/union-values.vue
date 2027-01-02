<script setup lang="ts">
  defineProps<{ values: string[] }>()
</script>

<template>
  <span
    dir="ltr"
    aria-hidden="true"
    class="hidden flex-wrap gap-(--spacing-2xs) @max-lg/table:flex"
  >
    <code
      v-for="value in values"
      :key="value"
      class="rounded-(--shape-control) border border-(--border-default) px-(--spacing-2xs) text-body-code-sm text-(--text-default)"
      >{{ value }}</code
    >
  </span>
</template>
