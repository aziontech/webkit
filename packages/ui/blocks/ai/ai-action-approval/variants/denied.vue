<script setup lang="ts">
  import AiActionApproval from '../ai-action-approval.vue'
  import { sampleApprovalProps, sampleDeniedMessages } from '../sample'
</script>

<template>
  <AiActionApproval
    v-bind="sampleApprovalProps"
    :messages="sampleDeniedMessages"
  />
</template>
