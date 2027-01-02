<script setup>
  import AgentSetupCard from '@aziontech/ui/agent-setup-card'
  import Button from '@aziontech/ui/button'
  import { ref } from 'vue'

  const open = ref(true)
</script>

<template>
  <div class="flex max-w-3xl flex-col items-start gap-(--spacing-md)">
    <AgentSetupCard
      v-model:open="open"
      :connection="{ status: 'pending' }"
    />
    <Button
      v-if="!open"
      label="Show agent setup again"
      variant="outline"
      size="medium"
      @click="open = true"
    />
  </div>
</template>
