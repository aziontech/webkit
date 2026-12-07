<script setup lang="ts">
  import CreateAgentOnboarding from '../create-agent-onboarding.vue'
</script>

<template>
  <CreateAgentOnboarding
    agent="cursor"
    token-error="The token wasn't created. Your session may have expired: sign in again and retry."
  />
</template>
