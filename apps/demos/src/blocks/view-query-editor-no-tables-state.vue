<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import EmptyState from '@aziontech/ui/empty-state'
  import Skeleton from '@aziontech/ui/skeleton'
  import { computed } from 'vue'

  import { QUERY_EDITOR_COPY, type QueryEditorCopy } from './view-query-editor.query-editor-copy'

  defineOptions({ name: 'NoTablesState' })

  export interface NoTablesStateProps {
    /** The tables are loading: skeleton lines hold the pane. */
    loading?: boolean
    /** Why the tables could not load; a danger alert with Try again replaces the empty state. */
    error?: string
    /** Why the tables cannot be listed; set, the pane says the tables are not available instead of claiming none exist. */
    unavailableReason?: string
    /** Why creating a table is unavailable; set, Create table stays focusable, disabled, with this text as its reason. */
    createTableDisabledReason?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<QueryEditorCopy>
  }

  const props = withDefaults(defineProps<NoTablesStateProps>(), {
    loading: false,
    error: '',
    unavailableReason: '',
    createTableDisabledReason: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    'create-table': [event: MouseEvent]
    'open-editor': [event: MouseEvent]
    'refresh-tables': [event: MouseEvent]
    retry: [event: MouseEvent]
  }>()

  const copy = computed<QueryEditorCopy>(() => ({ ...QUERY_EDITOR_COPY, ...props.labels }))
</script>

<template>
  <div
    v-if="loading && !unavailableReason"
    class="flex flex-col gap-(--spacing-sm) p-(--spacing-md)"
    aria-busy="true"
  >
    <Skeleton
      v-for="line in 4"
      :key="line"
      height="2rem"
    />
  </div>
  <div
    v-else-if="error && !unavailableReason"
    class="p-(--spacing-md)"
  >
    <Alert
      severity="danger"
      :label="error"
      :action-label="copy.retry"
      @action="(event: MouseEvent) => emit('retry', event)"
    />
  </div>
  <div
    v-else
    class="flex flex-1 items-center justify-center p-(--spacing-md)"
  >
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
