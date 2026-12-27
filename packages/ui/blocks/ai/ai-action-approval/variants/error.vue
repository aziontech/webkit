<script setup lang="ts">
  import AiActionApproval from '../ai-action-approval.vue'
  import { sampleApprovalProps, sampleFailedMessages } from '../sample'
</script>

<template>
  <AiActionApproval
    v-bind="sampleApprovalProps"
    :messages="sampleFailedMessages"
  />
</template>
