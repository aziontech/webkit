<script setup>
  import SubagentCard from '@aziontech/ui/subagent-card'
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <SubagentCard
      name="reviewer"
      title="Reviewing the function code"
      description="Found two places that read the request body twice."
      status="success"
      :duration="95"
    />
  </div>
</template>
