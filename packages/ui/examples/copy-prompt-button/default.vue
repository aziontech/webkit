<script setup>
  import CopyPromptButton from '@aziontech/ui/copy-prompt-button'

  const prompt =
    'Set up the Azion CLI, connect the Azion docs over MCP and link this project to my Azion account.'
</script>

<template>
  <CopyPromptButton
    :value="prompt"
    label="Set up your coding agent"
    copied-label="Prompt copied"
  />
</template>
