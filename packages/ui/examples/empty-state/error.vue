<script setup>
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
</script>

<template>
  <EmptyState
    severity="danger"
    icon="az az-circle-alert"
    title="Could not load the applications"
    description="The service did not answer. Check your connection and try again."
    size="small"
    bordered
  >
    <template #actions>
      <Button
        label="Try again"
        variant="secondary"
        size="small"
        icon="az az-refresh"
      />
    </template>
  </EmptyState>
</template>
