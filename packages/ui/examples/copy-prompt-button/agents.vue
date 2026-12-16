<script setup>
  import CopyPromptButton from '@aziontech/ui/copy-prompt-button'

  const prompt = 'Deploy this repository to Azion with the Azion CLI.'
  const agents = [
    { name: 'Claude', icon: 'az-color az-claude' },
    { name: 'GitHub Copilot', icon: 'az-color az-github-copilot' },
    { name: 'Codex', icon: 'az-color az-codex' }
  ]
</script>

<template>
  <CopyPromptButton
    :value="prompt"
    :agents="agents"
    label="Set up your coding agent"
    copied-label="Prompt copied"
  />
</template>
