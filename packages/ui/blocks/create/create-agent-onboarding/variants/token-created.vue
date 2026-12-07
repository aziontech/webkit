<script setup lang="ts">
  import CreateAgentOnboarding from '../create-agent-onboarding.vue'
  import { sampleToken } from '../sample'
</script>

<template>
  <CreateAgentOnboarding :token="sampleToken" />
</template>
