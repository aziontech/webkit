<script setup lang="ts">
  import AiChatDrawer from '../ai-chat-drawer.vue'
  import { sampleDrawerProps, sampleStreamingMessages } from '../sample'
</script>

<template>
  <AiChatDrawer
    v-bind="sampleDrawerProps"
    :messages="sampleStreamingMessages"
    loading
  />
</template>
