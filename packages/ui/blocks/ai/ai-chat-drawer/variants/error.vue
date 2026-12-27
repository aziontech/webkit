<script setup lang="ts">
  import AiChatDrawer from '../ai-chat-drawer.vue'
  import { sampleDrawerProps, sampleInterruptedError, sampleInterruptedMessages } from '../sample'
</script>

<template>
  <AiChatDrawer
    v-bind="sampleDrawerProps"
    :messages="sampleInterruptedMessages"
    :error="sampleInterruptedError"
  />
</template>
