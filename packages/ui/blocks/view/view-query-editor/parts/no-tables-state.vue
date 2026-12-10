<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'

  defineOptions({ name: 'NoTablesState' })

  export interface NoTablesStateProps {
    /** Why the tables cannot be listed; set, the pane says the tables are not available instead of claiming none exist. */
    unavailableReason?: string
  }

  withDefaults(defineProps<NoTablesStateProps>(), { unavailableReason: '' })

  const emit = defineEmits<{
    'create-table': [event: MouseEvent]
    'open-editor': [event: MouseEvent]
    'refresh-tables': [event: MouseEvent]
  }>()
</script>

<template>
  <div class="flex flex-1 items-center justify-center p-(--spacing-md)">
    <EmptyState
      bordered
      size="medium"
      :icon="unavailableReason ? 'az az-database' : 'az az-table'"
      :title="unavailableReason ? 'Tables not available' : 'No tables yet'"
      :description="unavailableReason || 'Create your first table to store your data.'"
      class="w-full max-w-(--container-2xl)"
    >
      <template #actions>
        <div
          v-if="unavailableReason"
          class="flex w-full flex-col gap-(--spacing-xs) md:w-fit md:flex-row"
        >
          <Button
            label="Open editor"
            icon="az az-code"
            variant="secondary"
            size="medium"
            class="w-full"
            @click="(event: MouseEvent) => emit('open-editor', event)"
          />
          <Button
            label="Retry"
            icon="az az-refresh"
            variant="outline"
            size="medium"
            class="w-full"
            @click="(event: MouseEvent) => emit('refresh-tables', event)"
          />
        </div>
        <div
          v-else
          class="w-full md:w-fit"
        >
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
