<script setup>
  import ToolApproval from '@aziontech/ui/tool-approval'
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <ToolApproval
      title="Approve deployment to production?"
      description="Deploys the current build of storefront to production."
      status="denied"
    />
  </div>
</template>
