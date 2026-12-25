<script setup>
  import SubagentCard from '@aziontech/ui/subagent-card'
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <SubagentCard
      name="analyst"
      title="Reading the error rate of www.example.com"
      description="The metrics service did not answer in 30 seconds."
      status="error"
      :duration="31"
    />
  </div>
</template>
