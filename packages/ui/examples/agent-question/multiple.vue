<script setup>
  import AgentQuestion from '@aziontech/ui/agent-question'
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <AgentQuestion
      multiple
      title="Which regions should serve the new workload?"
      description="Select every region your customers are in."
      :options="[
        { value: 'americas', label: 'Americas' },
        { value: 'europe', label: 'Europe' },
        { value: 'asia', label: 'Asia Pacific' }
      ]"
      submit-label="Use these regions"
    />
  </div>
</template>
