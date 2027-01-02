<script setup>
  import Badge from '@aziontech/ui/badge'
</script>

<template>
  <span class="inline-flex items-center gap-(--spacing-xs) text-body-sm text-(--text-default)">
    Passed
    <Badge
      label="99"
      severity="success"
    />
  </span>
</template>
