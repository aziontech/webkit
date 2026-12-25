<script setup>
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
</script>

<template>
  <EmptyState
    title="No domains yet"
    description="Add a domain to serve your application from your own address."
    icon="az az-domains"
  >
    <template #actions>
      <Button
        variant="primary"
        label="Add domain"
      />
    </template>
  </EmptyState>
</template>
