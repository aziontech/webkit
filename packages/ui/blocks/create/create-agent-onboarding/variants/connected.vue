<script setup lang="ts">
  import CreateAgentOnboarding from '../create-agent-onboarding.vue'
  import { sampleConnection, sampleToken } from '../sample'
</script>

<template>
  <CreateAgentOnboarding
    :token="sampleToken"
    :connection="sampleConnection"
  />
</template>
