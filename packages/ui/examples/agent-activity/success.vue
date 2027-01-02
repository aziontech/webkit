<script setup>
  import AgentActivity from '@aziontech/ui/agent-activity'

  const steps = [
    { key: 'search', title: 'Searching the docs', status: 'success' },
    { key: 'purge', title: 'Purging the cache of example.com', status: 'success' },
    { key: 'notify', title: 'Notifying the team', status: 'skipped' },
    { key: 'report', title: 'Writing the report', status: 'success' }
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
