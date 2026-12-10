<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import CodeEditor from '@aziontech/ui/code-editor'
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import Field from '@aziontech/ui/field'
  import { computed } from 'vue'

  import type { SchemaEditorColumn, SchemaEditorTable } from '../edit-schema.vue'
  import { SCHEMA_COPY, type SchemaCopy } from '../lib/schema-copy'
  import ColumnTypeSelect from './column-type-select.vue'

  const props = withDefaults(
    defineProps<{
      table: SchemaEditorTable | undefined
      column: string
      current: SchemaEditorColumn | undefined
      submitting: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<SchemaCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    confirm: [event: MouseEvent]
  }>()

  const open = defineModel<boolean>('open', { required: true })
  const type = defineModel<string>('type', { required: true })

  const copy = computed<SchemaCopy>(() => ({ ...SCHEMA_COPY, ...props.labels }))

  const sql = computed(() => {
    if (!props.table || !props.current) return ''
    const name = props.table.name
    const columns = props.table.columns.map((column) =>
      column.name === props.column
        ? `${column.name} ${type.value}`
        : `${column.name} ${column.type}`
    )
    return [
      'BEGIN;',
      `CREATE TABLE ${name}_new (${columns.join(', ')});`,
      `INSERT INTO ${name}_new SELECT * FROM ${name};`,
      `DROP TABLE ${name};`,
      `ALTER TABLE ${name}_new RENAME TO ${name};`,
      'COMMIT;'
    ].join('\n')
  })
</script>

<template>
  <ConfirmDialog
    v-model:open="open"
    :title="copy.changeTypeTitle(column)"
    size="medium"
  >
    <div class="flex flex-col gap-(--spacing-md)">
      <Alert
        severity="warning"
        :label="copy.changeTypeWarning"
      />
      <Field>
        <Field.Label>{{ copy.newType }}</Field.Label>
        <ColumnTypeSelect
          v-model:type="type"
          :labels="labels"
        />
        <Field.Description>{{ copy.currentType(current?.type ?? '') }}</Field.Description>
      </Field>
      <CodeEditor
        :model-value="sql"
        language="sql"
        readonly
        height="10rem"
        :aria-label="copy.statementsLabel"
      />
    </div>
    <template #actions="{ close }">
      <Button
        :label="copy.cancel"
        variant="outline"
        size="medium"
        :disabled="submitting"
        @click="close"
      />
      <Button
        :label="copy.changeType"
        variant="danger"
        size="medium"
        :loading="submitting"
        :disabled="type === current?.type"
        @click="emit('confirm', $event)"
      />
    </template>
  </ConfirmDialog>
</template>
