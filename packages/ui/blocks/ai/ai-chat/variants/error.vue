<script setup lang="ts">
  import AiChat from '../ai-chat.vue'
  import { sampleChatProps, sampleInterruptedError, sampleInterruptedMessages } from '../sample'
</script>

<template>
  <AiChat
    v-bind="sampleChatProps"
    :messages="sampleInterruptedMessages"
    :error="sampleInterruptedError"
  />
</template>
