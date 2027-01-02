<script setup>
  import CopyPromptButton from '@aziontech/ui/copy-prompt-button'
  import DocCard from '@aziontech/ui/doc-card'

  const prompt = 'Set up the Azion CLI, connect the Azion docs over MCP and link this project.'
</script>

<template>
  <DocCard
    title="Applications"
    icon="az az-server"
    href="/docs/applications"
    link-label="Read the guide"
    label="Serve and cache your application at the edge, close to the people using it."
  >
    <template #actions>
      <CopyPromptButton :value="prompt" />
    </template>
  </DocCard>
</template>
