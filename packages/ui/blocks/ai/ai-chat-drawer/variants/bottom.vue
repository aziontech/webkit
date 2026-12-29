<script setup lang="ts">
  import AiChatDrawer from '../ai-chat-drawer.vue'
  import SampleConsole from '../parts/sample-console.vue'
  import { sampleDrawerProps, sampleLongThread, sampleLongThreadFollowUps } from '../sample'
</script>

<template>
  <SampleConsole>
    <AiChatDrawer
      v-bind="sampleDrawerProps"
      :messages="sampleLongThread"
      :follow-ups="sampleLongThreadFollowUps"
      :placement="{ pinned: true, side: 'bottom' }"
    />
  </SampleConsole>
</template>
