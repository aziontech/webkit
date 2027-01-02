<script setup>
  import AgentSetupCard from '@aziontech/ui/agent-setup-card'
  import { ref } from 'vue'

  const agent = ref('cursor')
  const connection = { status: 'success', agent: 'cursor' }
</script>

<template>
  <AgentSetupCard
    v-model:agent="agent"
    :connection="connection"
    :closable="false"
    class="max-w-3xl"
  />
</template>
