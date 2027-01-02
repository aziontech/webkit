<script setup>
  import SubagentCard from '@aziontech/ui/subagent-card'
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <SubagentCard
      name="deployer"
      title="Deploying the new cache rules"
      description="Waiting for you to allow the deploy to production."
      status="pending"
      :duration="18"
    />
  </div>
</template>
