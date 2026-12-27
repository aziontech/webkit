<script setup lang="ts">
  import AiChat from '../ai-chat.vue'
  import { sampleChatProps, sampleStreamingMessages } from '../sample'
</script>

<template>
  <AiChat
    v-bind="sampleChatProps"
    :messages="sampleStreamingMessages"
    loading
  />
</template>
