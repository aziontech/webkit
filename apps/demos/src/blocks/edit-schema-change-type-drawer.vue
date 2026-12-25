<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import CodeEditor from '@aziontech/ui/code-editor'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import Field from '@aziontech/ui/field'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelHeader from '@aziontech/ui/panel-header'
  import { computed } from 'vue'

  import { tableDefinition } from './edit-schema.column-constraints'
  import { SCHEMA_COPY, type SchemaCopy } from './edit-schema.schema-copy'
  import type { SchemaEditorColumn, SchemaEditorTable } from './edit-schema.vue'
  import ColumnTypeSelect from './edit-schema-column-type-select.vue'
  import DrawerFormFooter from './edit-schema-drawer-form-footer.vue'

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
    confirm: [event: Event]
  }>()

  const open = defineModel<boolean>('open', { required: true })
  const type = defineModel<string>('type', { required: true })

  const copy = computed<SchemaCopy>(() => ({ ...SCHEMA_COPY, ...props.labels }))
  const unchanged = computed(() => type.value === props.current?.type)

  const sql = computed(() => {
    if (!props.table || !props.current) return ''
    const name = props.table.name
    const columns = tableDefinition(
      props.table.columns.map((column) =>
        column.name === props.column ? { ...column, type: type.value } : column
      )
    )
    return [
      'BEGIN;',
      `CREATE TABLE ${name}_new (${columns});`,
      `INSERT INTO ${name}_new SELECT * FROM ${name};`,
      `DROP TABLE ${name};`,
      `ALTER TABLE ${name}_new RENAME TO ${name};`,
      'COMMIT;'
    ].join('\n')
  })

  const submit = (event: Event) => {
    if (props.submitting || unchanged.value) return
    emit('confirm', event)
  }
</script>

<template>
  <Drawer
    v-model:open="open"
    size="large"
    side="end"
  >
    <DrawerContent>
      <form
        class="flex min-h-0 flex-1 flex-col"
        :aria-label="copy.changeTypeTitle(column)"
        novalidate
        @submit.prevent="submit"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DrawerTitle>{{ copy.changeTypeTitle(column) }}</DrawerTitle>
            <p class="text-body-sm text-(--text-muted)">
              {{ copy.changeTypeDescription(column, table?.name ?? '') }}
            </p>
          </div>
        </PanelHeader>
        <PanelBody>
          <fieldset
            class="m-0 flex min-w-0 flex-col gap-(--spacing-md) border-0 p-0"
            :disabled="submitting"
          >
            <legend class="sr-only">{{ copy.changeTypeTitle(column) }}</legend>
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
          </fieldset>
        </PanelBody>
        <DrawerFormFooter
          :submit-label="copy.changeType"
          submit-variant="danger"
          :submit-disabled="unchanged"
          :labels="labels"
          :submitting="submitting"
          @cancel="open = false"
        />
      </form>
    </DrawerContent>
  </Drawer>
</template>
