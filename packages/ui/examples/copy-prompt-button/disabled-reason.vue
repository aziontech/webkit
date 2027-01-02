<script setup>
  import CopyPromptButton from '@aziontech/ui/copy-prompt-button'

  const reason = 'The prompt is ready after you create your first application.'
</script>

<template>
  <div class="flex flex-wrap items-center gap-(--spacing-sm)">
    <CopyPromptButton
      value="Set up the Azion CLI."
      disabled
      :disabled-reason="reason"
    />
    <p class="text-body-sm text-(--text-muted)">
      {{ reason }}
    </p>
  </div>
</template>
