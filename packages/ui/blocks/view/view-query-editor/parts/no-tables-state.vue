<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import { computed } from 'vue'

  import { QUERY_EDITOR_COPY, type QueryEditorCopy } from '../lib/query-editor-copy'

  defineOptions({ name: 'NoTablesState' })

  export interface NoTablesStateProps {
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<QueryEditorCopy>
  }

  const props = withDefaults(defineProps<NoTablesStateProps>(), {
    labels: () => ({})
  })

  const emit = defineEmits<{
    'create-table': [event: MouseEvent]
  }>()

  const copy = computed<QueryEditorCopy>(() => ({ ...QUERY_EDITOR_COPY, ...props.labels }))
</script>

<template>
  <div class="flex flex-1 items-center justify-center p-(--spacing-md)">
    <EmptyState
      bordered
      size="medium"
      icon="az az-table"
      :title="copy.noTablesTitle"
      :description="copy.noTablesDescription"
      class="w-full max-w-(--container-2xl)"
    >
      <template #actions>
        <div class="w-full md:w-fit">
          <Button
            :label="copy.createTable"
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
