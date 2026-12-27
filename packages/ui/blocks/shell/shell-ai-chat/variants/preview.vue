<script setup lang="ts">
  import { sampleAccount, sampleChats, sampleNow, samplePickers, sampleProjects } from '../sample'
  import ShellAiChat from '../shell-ai-chat.vue'
</script>

<template>
  <ShellAiChat
    :chats="sampleChats"
    :projects="sampleProjects"
    :account="sampleAccount"
    :pickers="samplePickers"
    :now="sampleNow"
  />
</template>
