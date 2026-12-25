<script setup>
  import SubagentCard from '@aziontech/ui/subagent-card'
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <SubagentCard
      name="planner"
      title="Planning the migration of acme-store"
      description="Stopped by Jane Doe."
      status="canceled"
      :duration="7"
    />
  </div>
</template>
