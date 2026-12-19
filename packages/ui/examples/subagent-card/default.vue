<script setup>
  import SubagentCard from '@aziontech/ui/subagent-card'
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <SubagentCard
      name="researcher"
      title="Comparing cache plans"
      description="Reading the pricing page of each plan."
      status="running"
      :duration="42"
    />
  </div>
</template>
