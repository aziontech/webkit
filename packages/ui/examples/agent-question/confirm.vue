<script setup>
  import AgentQuestion from '@aziontech/ui/agent-question'
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <AgentQuestion
      type="confirm"
      title="Turn on Brotli compression for the new workload?"
      description="Text responses get smaller; older clients still receive gzip."
      submit-label="Turn it on"
      decline-label="Leave it off"
    />
  </div>
</template>
