<script setup>
  import CopyPromptButton from '@aziontech/ui/copy-prompt-button'

  const prompt =
    'Set up the Azion CLI, connect the Azion docs over MCP and link this project to my Azion account.'
</script>

<template>
  <div class="flex flex-wrap items-center gap-(--spacing-sm)">
    <CopyPromptButton
      :value="prompt"
      size="small"
    />
    <CopyPromptButton
      :value="prompt"
      size="medium"
    />
    <CopyPromptButton
      :value="prompt"
      size="large"
    />
  </div>
</template>
