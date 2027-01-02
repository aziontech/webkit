<script setup>
  import CopyPromptButton from '@aziontech/ui/copy-prompt-button'

  const prompt = 'Deploy this repository to Azion with the Azion CLI.'
  const agents = [
    { name: 'Claude', icon: 'az az-claude' },
    { name: 'GitHub Copilot', icon: 'az az-microsoft-copilot' },
    { name: 'Devin Desktop', icon: 'az az-terminal' }
  ]
</script>

<template>
  <CopyPromptButton
    :value="prompt"
    :agents="agents"
  />
</template>
