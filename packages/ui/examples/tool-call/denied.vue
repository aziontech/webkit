<script setup>
  import ToolCall from '@aziontech/ui/tool-call'
</script>

<template>
  <div class="w-full max-w-(--container-3xl)">
    <ToolCall
      name="delete_domain"
      title="Deleting www.example.com"
      status="denied"
    />
  </div>
</template>
