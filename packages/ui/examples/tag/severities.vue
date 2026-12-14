<script setup>
  import Tag from '@aziontech/ui/tag'
</script>

<template>
  <div class="flex flex-wrap items-center gap-(--spacing-md)">
    <Tag
      label="Staging"
      severity="neutral"
    />
    <Tag
      label="Beta"
      severity="info"
    />
    <Tag
      label="Allowed"
      severity="success"
    />
    <Tag
      label="Rate limited"
      severity="warning"
    />
    <Tag
      label="Blocked"
      severity="danger"
    />
  </div>
</template>
