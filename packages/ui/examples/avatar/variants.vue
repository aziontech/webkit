<script setup>
  import Avatar from '@aziontech/ui/avatar'
</script>

<template>
  <div class="flex flex-wrap items-end gap-6">
    <div class="flex flex-col items-center gap-(--spacing-xs)">
      <Avatar
        variant="circle"
        label="AB"
        size="medium"
      />
      <span class="text-body-xs text-(--text-muted)">Circle</span>
    </div>
    <div class="flex flex-col items-center gap-(--spacing-xs)">
      <Avatar
        variant="square"
        label="AB"
        size="medium"
      />
      <span class="text-body-xs text-(--text-muted)">Square</span>
    </div>
  </div>
</template>
