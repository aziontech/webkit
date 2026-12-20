<script setup lang="ts">
  import Tag from '@aziontech/ui/tag'

  defineProps<{ values: string[] }>()
</script>

<template>
  <span
    dir="ltr"
    aria-hidden="true"
    class="hidden flex-wrap gap-(--spacing-2xs) @max-lg/table:flex"
  >
    <Tag
      v-for="value in values"
      :key="value"
      severity="neutral"
      size="small"
      :label="value"
    />
  </span>
</template>
