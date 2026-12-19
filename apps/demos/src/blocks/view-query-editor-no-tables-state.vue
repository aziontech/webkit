<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import { computed } from 'vue'

  import { QUERY_EDITOR_COPY, type QueryEditorCopy } from './view-query-editor.query-editor-copy'

  defineOptions({ name: 'NoTablesState' })

  export interface NoTablesStateProps {
    /** Why the tables cannot be listed; set, the pane says the tables are not available instead of claiming none exist. */
    unavailableReason?: string
    /** Why creating a table is unavailable; set, Create table stays focusable, disabled, with this text as its reason. */
    createTableDisabledReason?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<QueryEditorCopy>
  }

  const props = withDefaults(defineProps<NoTablesStateProps>(), {
    unavailableReason: '',
    createTableDisabledReason: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    'create-table': [event: MouseEvent]
    'open-editor': [event: MouseEvent]
    'refresh-tables': [event: MouseEvent]
  }>()

  const copy = computed<QueryEditorCopy>(() => ({ ...QUERY_EDITOR_COPY, ...props.labels }))
</script>

<template>
  <div class="flex flex-1 items-center justify-center p-(--spacing-md)">
    <EmptyState
      bordered
      size="medium"
      :icon="unavailableReason ? 'az az-database' : 'az az-table'"
      :title="unavailableReason ? copy.tablesUnavailableTitle : copy.noTablesTitle"
      :description="unavailableReason || copy.noTablesDescription"
      class="w-full max-w-(--container-2xl)"
    >
      <template #actions>
        <div
          v-if="unavailableReason"
          class="grid w-full gap-(--spacing-xs) md:w-fit md:grid-flow-col md:auto-cols-max"
        >
          <Button
            :label="copy.openEditor"
            icon="az az-code"
            variant="secondary"
            size="medium"
            class="w-full"
            @click="(event: MouseEvent) => emit('open-editor', event)"
          />
          <Button
            :label="copy.retry"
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
            :label="copy.createTable"
            icon="az az-plus"
            variant="secondary"
            size="medium"
            class="w-full"
            :disabled="Boolean(createTableDisabledReason)"
            :disabled-reason="createTableDisabledReason"
            @click="(event: MouseEvent) => emit('create-table', event)"
          />
        </div>
      </template>
    </EmptyState>
  </div>
</template>
