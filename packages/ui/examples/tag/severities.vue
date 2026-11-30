<script setup>
  import Tag from '@aziontech/ui/tag'
</script>

<template>
  <div class="flex flex-wrap items-center gap-(--spacing-md)">
    <Tag
      label="Inactive"
      severity="neutral"
    />
    <Tag
      label="Admin"
      severity="info"
    />
    <Tag
      label="Active"
      severity="success"
    />
    <Tag
      label="Pending"
      severity="warning"
    />
    <Tag
      label="Blocked"
      severity="danger"
    />
  </div>
</template>
