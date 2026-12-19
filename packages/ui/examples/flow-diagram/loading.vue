<script setup>
  import FlowDiagram from '@aziontech/ui/flow-diagram-root'
</script>

<template>
  <FlowDiagram
    :nodes="[]"
    :edges="[]"
    aria-label="Request path of acme-store"
    loading
  />
</template>
