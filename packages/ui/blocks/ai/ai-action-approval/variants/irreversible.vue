<script setup lang="ts">
  import AiActionApproval from '../ai-action-approval.vue'
  import { sampleApprovalProps, sampleDeleteMessages } from '../sample'
</script>

<template>
  <AiActionApproval
    v-bind="sampleApprovalProps"
    :messages="sampleDeleteMessages"
  />
</template>
