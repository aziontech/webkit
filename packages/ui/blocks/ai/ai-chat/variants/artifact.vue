<script setup lang="ts">
  import AiChat from '../ai-chat.vue'
  import {
    sampleArtifactFollowUps,
    sampleArtifacts,
    sampleArtifactThread,
    sampleChatProps
  } from '../sample'
</script>

<template>
  <AiChat
    v-bind="sampleChatProps"
    :messages="sampleArtifactThread"
    :artifacts="sampleArtifacts"
    :follow-ups="sampleArtifactFollowUps"
  />
</template>
