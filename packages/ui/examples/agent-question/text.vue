<script setup>
  import AgentQuestion from '@aziontech/ui/agent-question'
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <AgentQuestion
      type="text"
      title="Which domain should the new workload answer on?"
      description="I could not find a domain in the repository settings."
      placeholder="shop.example.com"
      submit-label="Use this domain"
      skippable
      skip-label="Use the azion.app domain"
    />
  </div>
</template>
