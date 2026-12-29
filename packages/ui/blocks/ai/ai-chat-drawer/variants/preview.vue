<script setup lang="ts">
  import AiChatDrawer from '../ai-chat-drawer.vue'
  import SampleConsole from '../parts/sample-console.vue'
  import { sampleDrawerProps } from '../sample'
</script>

<template>
  <SampleConsole>
    <AiChatDrawer v-bind="sampleDrawerProps" />
  </SampleConsole>
</template>
