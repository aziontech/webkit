<script setup>
  import ToolApproval from '@aziontech/ui/tool-approval'
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <ToolApproval
      title="Allow `purge_urls`?"
      description="Purges https://www.example.com/styles.css from every data center."
      status="approved"
    />
  </div>
</template>
