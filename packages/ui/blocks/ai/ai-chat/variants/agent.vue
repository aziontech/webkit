<script setup lang="ts">
  import type { AiChatInterrupt } from '@aziontech/ui/utils/ai-chat'
  import { ref } from 'vue'

  import AiChat from '../ai-chat.vue'
  import { sampleAgentInterrupts, sampleAgentMessages, sampleChatProps } from '../sample'

  const interrupts = ref<AiChatInterrupt[]>(
    sampleAgentInterrupts.map((interrupt) => ({
      ...interrupt,
      resolveInterrupt: () => settle(interrupt.id),
      cancel: () => settle(interrupt.id)
    }))
  )

  function settle(id: string | undefined) {
    interrupts.value = interrupts.value.filter((interrupt) => interrupt.id !== id)
  }
</script>

<template>
  <AiChat
    v-bind="sampleChatProps"
    :messages="sampleAgentMessages"
    :interrupts="interrupts"
  />
</template>
