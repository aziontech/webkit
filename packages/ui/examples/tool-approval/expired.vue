<script setup>
  import ToolApproval from '@aziontech/ui/tool-approval'
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <ToolApproval
      title="Allow `delete_cache_rule`?"
      description="Removes the rule that caches images for one day."
      status="expired"
    />
  </div>
</template>
