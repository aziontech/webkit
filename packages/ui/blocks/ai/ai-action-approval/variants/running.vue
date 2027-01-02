<script setup lang="ts">
  import AiActionApproval from '../ai-action-approval.vue'
  import { sampleApprovalProps, sampleRunningMessages } from '../sample'
</script>

<template>
  <AiActionApproval
    v-bind="sampleApprovalProps"
    :messages="sampleRunningMessages"
    loading
  />
</template>
