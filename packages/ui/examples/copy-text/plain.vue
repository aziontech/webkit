<script setup>
  import CopyText from '@aziontech/ui/copy-text'
</script>

<template>
  <div class="flex max-w-(--container-3xs) flex-col gap-(--spacing-xs)">
    <span class="text-label-sm text-(--text-muted)">Request ID</span>
    <span class="flex min-w-0 text-body-sm">
      <CopyText
        value="6ba7b810-9dad-11d1-80b4-00c04fd430c8"
        aria-label="Copy request ID"
        size="small"
        :bordered="false"
      />
    </span>
  </div>
</template>
