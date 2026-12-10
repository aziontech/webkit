<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import CodeEditor from '@aziontech/ui/code-editor'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import { computed } from 'vue'

  import type { SchemaEditorTable } from '../edit-schema.vue'
  import { SCHEMA_COPY, type SchemaCopy } from '../lib/schema-copy'

  const props = withDefaults(
    defineProps<{
      table: SchemaEditorTable | undefined
      submitting: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<SchemaCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    confirm: [event: Event]
  }>()

  const open = defineModel<boolean>('open', { required: true })

  const copy = computed<SchemaCopy>(() => ({ ...SCHEMA_COPY, ...props.labels }))
</script>

<template>
  <ConfirmDialog
    v-model:open="open"
    :title="copy.truncateTitle(table?.name ?? '')"
    size="medium"
    :confirm-label="copy.truncateTable"
    :confirmation-phrase="table?.name ?? ''"
    :loading="submitting"
    @confirm="emit('confirm', $event)"
  >
    <div class="flex flex-col gap-(--spacing-md)">
      <Alert
        severity="warning"
        :label="copy.truncateWarning"
      />
      <p class="m-0 text-body-sm text-(--text-muted)">
        {{ copy.truncateDescription(table?.name ?? '', table?.rowCount ?? 0) }}
      </p>
      <CodeEditor
        :model-value="`TRUNCATE TABLE ${table?.name ?? ''};`"
        language="sql"
        readonly
        height="3rem"
        :show-line-numbers="false"
        :aria-label="copy.statementLabel"
      />
    </div>
  </ConfirmDialog>
</template>
