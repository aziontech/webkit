<script setup>
  import AgentQuestion from '@aziontech/ui/agent-question'

  const options = [
    { value: 'staging', label: 'Staging' },
    { value: 'production', label: 'Production' }
  ]
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <AgentQuestion
      title="Which environment should the new rule go to?"
      :options="options"
      model-value="staging"
      status="success"
    />
  </div>
</template>
