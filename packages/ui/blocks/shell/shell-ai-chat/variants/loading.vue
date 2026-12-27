<script setup lang="ts">
  import { sampleAccount, samplePickers } from '../sample'
  import ShellAiChat from '../shell-ai-chat.vue'
</script>

<template>
  <ShellAiChat
    :account="sampleAccount"
    :pickers="samplePickers"
    loading
  />
</template>
