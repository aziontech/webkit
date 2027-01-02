<script setup lang="ts">
  import AiActionApproval from '../ai-action-approval.vue'
  import { sampleApprovalProps, sampleApprovedMessages } from '../sample'
</script>

<template>
  <AiActionApproval
    v-bind="sampleApprovalProps"
    :messages="sampleApprovedMessages"
  />
</template>
