<script setup>
  import CopyButton from '@aziontech/ui/copy-button'

  const reason = 'Only an account owner can copy the API token.'
</script>

<template>
  <div class="flex flex-wrap items-center gap-(--spacing-sm)">
    <CopyButton
      value="token-example-0001"
      aria-label="Copy token"
      disabled
      :disabled-reason="reason"
    />
    <p class="text-body-sm text-(--text-muted)">
      {{ reason }}
    </p>
  </div>
</template>
