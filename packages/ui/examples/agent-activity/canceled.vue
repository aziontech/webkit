<script setup>
  import AgentActivity from '@aziontech/ui/agent-activity'

  const steps = [
    { key: 'search', title: 'Searching the docs', status: 'success' },
    { key: 'deploy', title: 'Deploying the workload', status: 'canceled' },
    { key: 'notify', title: 'Notifying the team', status: 'canceled' }
  ]
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <AgentActivity
      :steps="steps"
      default-open
    />
  </div>
</template>
