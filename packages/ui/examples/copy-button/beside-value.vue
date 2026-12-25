<script setup>
  import CopyButton from '@aziontech/ui/copy-button'

  const domain = 'acme-store.example.com'
</script>

<template>
  <div class="flex items-center gap-(--spacing-xs)">
    <span class="min-w-0 truncate text-body-code-sm text-(--text-default)">{{ domain }}</span>
    <CopyButton
      :value="domain"
      aria-label="Copy domain"
      size="small"
    />
  </div>
</template>
