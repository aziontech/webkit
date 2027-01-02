<script setup lang="ts">
  import { useTemplateRef } from 'vue'

  import AiChatDrawer from '../ai-chat-drawer.vue'
  import SampleConsole from '../parts/sample-console.vue'
  import { sampleDrawerProps } from '../sample'

  const chat = useTemplateRef('chat')
</script>

<template>
  <SampleConsole :chat="chat">
    <AiChatDrawer
      ref="chat"
      v-bind="sampleDrawerProps"
    />
  </SampleConsole>
</template>
