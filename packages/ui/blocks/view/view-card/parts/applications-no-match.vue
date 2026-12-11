<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'

  const emit = defineEmits<{
    clear: [event: MouseEvent]
  }>()
</script>

<template>
  <EmptyState
    size="medium"
    icon="az az-filter-off"
    title="No matching applications"
    description="No application matches these filters."
  >
    <template #actions>
      <Button
        label="Clear filters"
        variant="outline"
        size="small"
        @click="(event: MouseEvent) => emit('clear', event)"
      />
    </template>
  </EmptyState>
</template>
