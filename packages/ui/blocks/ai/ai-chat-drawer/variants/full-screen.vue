<script setup lang="ts">
  import AiChatDrawer from '../ai-chat-drawer.vue'
  import { sampleDrawerProps, sampleLongThread, sampleLongThreadFollowUps } from '../sample'
</script>

<template>
  <AiChatDrawer
    v-bind="sampleDrawerProps"
    :messages="sampleLongThread"
    :follow-ups="sampleLongThreadFollowUps"
    full-screen
  />
</template>
