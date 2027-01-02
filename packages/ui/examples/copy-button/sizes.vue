<script setup>
  import CopyButton from '@aziontech/ui/copy-button'
</script>

<template>
  <div class="flex flex-wrap items-center gap-(--spacing-md)">
    <CopyButton
      value="https://example.com/deploy/abc123"
      aria-label="Copy URL"
      size="small"
    />
    <CopyButton
      value="https://example.com/deploy/abc123"
      aria-label="Copy URL"
      size="medium"
    />
    <CopyButton
      value="https://example.com/deploy/abc123"
      aria-label="Copy URL"
      size="large"
    />
  </div>
</template>
