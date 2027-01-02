<script setup>
  import AgentActivity from '@aziontech/ui/agent-activity'

  const steps = [
    { key: 'search', title: 'Searching the docs', status: 'pending' },
    { key: 'read', title: 'Reading the cache settings', status: 'pending' },
    { key: 'write', title: 'Writing the answer', status: 'pending' }
  ]
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <AgentActivity :steps="steps" />
  </div>
</template>
