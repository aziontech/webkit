<script setup lang="ts">
  import { useTemplateRef } from 'vue'

  import AiChatDrawer from '../ai-chat-drawer.vue'
  import SampleConsole from '../parts/sample-console.vue'
  import { sampleDrawerProps, sampleInterruptedError, sampleInterruptedMessages } from '../sample'

  const chat = useTemplateRef('chat')
</script>

<template>
  <SampleConsole :chat="chat">
    <AiChatDrawer
      ref="chat"
      v-bind="sampleDrawerProps"
      :messages="sampleInterruptedMessages"
      :error="sampleInterruptedError"
    />
  </SampleConsole>
</template>
