<script setup>
  import Chip from '@aziontech/ui/chip'
</script>

<template>
  <div class="flex flex-wrap items-center gap-(--spacing-xs)">
    <Chip
      label="Status"
      variant="outline"
      size="medium"
      clickable
    />
    <Chip
      label="Region"
      variant="outline"
      size="medium"
      clickable
    />
  </div>
</template>
