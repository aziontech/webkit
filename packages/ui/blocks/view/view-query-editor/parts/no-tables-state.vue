<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'

  defineOptions({ name: 'NoTablesState' })

  const emit = defineEmits<{
    'create-table': [event: MouseEvent]
  }>()
</script>

<template>
  <div class="flex flex-1 items-center justify-center p-(--spacing-md)">
    <EmptyState
      bordered
      size="medium"
      icon="az az-table"
      title="No tables yet"
      description="Create your first table to store your data."
      class="w-full max-w-(--container-2xl)"
    >
      <template #actions>
        <div class="w-full md:w-fit">
          <Button
            label="Create table"
            icon="az az-plus"
            variant="secondary"
            size="medium"
            class="w-full"
            @click="(event: MouseEvent) => emit('create-table', event)"
          />
        </div>
      </template>
    </EmptyState>
  </div>
</template>
