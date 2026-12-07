<script setup>
  import Chip from '@aziontech/ui/chip'
</script>

<template>
  <div class="flex flex-wrap items-center gap-(--spacing-md)">
    <Chip
      label="Production"
      variant="filled"
      size="medium"
      removable
    />
    <Chip
      label="Status"
      variant="outline"
      size="medium"
      clickable
    />
    <Chip
      label="Add filter"
      variant="dashed"
      size="medium"
      clickable
    />
  </div>
</template>
