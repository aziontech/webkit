<script setup lang="ts">
  import AiChat from '../ai-chat.vue'
  import { sampleChatProps, sampleLongThread, sampleLongThreadFollowUps } from '../sample'
</script>

<template>
  <AiChat
    v-bind="sampleChatProps"
    :messages="sampleLongThread"
    :follow-ups="sampleLongThreadFollowUps"
  />
</template>
