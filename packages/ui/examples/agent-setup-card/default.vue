<script setup>
  import AgentSetupCard from '@aziontech/ui/agent-setup-card'
  import { ref } from 'vue'

  const open = ref(true)
</script>

<template>
  <AgentSetupCard
    v-model:open="open"
    class="max-w-3xl"
  />
</template>
