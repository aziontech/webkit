<script setup>
  import AgentActivity from '@aziontech/ui/agent-activity'

  const steps = [
    { key: 'search', title: 'Searching the docs', status: 'success' },
    {
      key: 'purge',
      title: 'Purging the cache of example.com',
      status: 'error',
      description: 'The purge quota for this hour is used up.'
    },
    { key: 'report', title: 'Writing the report', status: 'canceled' }
  ]
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <AgentActivity :steps="steps" />
  </div>
</template>
