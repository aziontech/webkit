<script setup>
  import AgentQuestion from '@aziontech/ui/agent-question'
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <AgentQuestion
      type="text"
      title="Which domain should the new workload answer on?"
      model-value="shop"
      status="error"
      error="Enter a full domain, such as shop.example.com."
      submit-label="Use this domain"
    />
  </div>
</template>
