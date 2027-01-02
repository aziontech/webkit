<script setup>
  import Tag from '@aziontech/ui/tag'
</script>

<template>
  <div class="flex flex-col gap-(--spacing-md)">
    <div class="flex flex-wrap items-center gap-(--spacing-md)">
      <Tag
        label="Medium"
        severity="neutral"
        size="medium"
      />
      <Tag
        label="Medium Icon"
        severity="neutral"
        icon="az az-tag"
        size="medium"
      />
    </div>
    <div class="flex flex-wrap items-center gap-(--spacing-md)">
      <Tag
        label="Small"
        severity="neutral"
        size="small"
      />
      <Tag
        label="Small Icon"
        severity="neutral"
        icon="az az-tag"
        size="small"
      />
    </div>
  </div>
</template>
