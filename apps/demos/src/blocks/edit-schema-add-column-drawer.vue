<script setup lang="ts">
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelHeader from '@aziontech/ui/panel-header'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import Switch from '@aziontech/ui/switch'
  import { computed, reactive, ref, watch } from 'vue'

  import { SCHEMA_COPY, type SchemaCopy } from './edit-schema.schema-copy'
  import type {
    SchemaEditorColumn,
    SchemaEditorColumnForm,
    SchemaEditorTable
  } from './edit-schema.vue'
  import ColumnTypeSelect from './edit-schema-column-type-select.vue'
  import DrawerFormFooter from './edit-schema-drawer-form-footer.vue'

  const props = withDefaults(
    defineProps<{
      table: SchemaEditorTable | undefined
      submitting: boolean
      defaultColumn: Partial<SchemaEditorColumnForm>
      defaultSubmitted: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<SchemaCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    submit: [event: Event, column: SchemaEditorColumn]
  }>()

  const open = defineModel<boolean>('open', { required: true })
  const typeQuery = defineModel<string>('typeQuery', { required: true })

  const copy = computed<SchemaCopy>(() => ({ ...SCHEMA_COPY, ...props.labels }))

  const blankColumn = (): SchemaEditorColumnForm => ({
    name: '',
    type: 'text',
    defaultValue: '',
    primaryKey: false,
    notNull: false
  })
  const columnForm = reactive<SchemaEditorColumnForm>({ ...blankColumn(), ...props.defaultColumn })
  const columnSubmitted = ref(props.defaultSubmitted)
  const columnNameError = computed(() => {
    if (!columnSubmitted.value) return ''
    const name = columnForm.name.trim()
    if (!name) return copy.value.fieldRequired
    if (props.table?.columns.some((column) => column.name === name.toLowerCase())) {
      return copy.value.columnNameTaken(props.table.name, name)
    }
    return ''
  })

  watch(open, (isOpen) => {
    if (!isOpen) return
    Object.assign(columnForm, blankColumn())
    columnSubmitted.value = false
    typeQuery.value = ''
  })

  const submit = (event: Event) => {
    columnSubmitted.value = true
    if (props.submitting || columnNameError.value || !props.table) return
    emit('submit', event, {
      name: columnForm.name.trim(),
      type: columnForm.type,
      primaryKey: columnForm.primaryKey,
      notNull: columnForm.notNull || columnForm.primaryKey,
      defaultValue: columnForm.defaultValue.trim()
    })
  }

  defineExpose({ submit })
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
        :aria-label="copy.addColumn"
        novalidate
        @submit.prevent="submit"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DrawerTitle>{{ copy.addColumn }}</DrawerTitle>
            <p class="text-body-sm text-(--text-muted)">
              {{ copy.addColumnDescription(table?.name ?? '') }}
            </p>
          </div>
        </PanelHeader>
        <PanelBody>
          <fieldset
            class="m-0 flex min-w-0 flex-col border-0 p-0"
            :disabled="submitting"
          >
            <legend class="sr-only">{{ copy.addColumn }}</legend>
            <SettingsGroup
              :label="copy.columnGroup"
              :hint="copy.columnGroupHint"
            >
              <div class="flex w-full min-w-0 flex-col gap-(--spacing-md)">
                <Field
                  required
                  :invalid="!!columnNameError"
                >
                  <Field.Label>{{ copy.nameLabel }}</Field.Label>
                  <Input
                    v-model="columnForm.name"
                    size="large"
                    class="w-full"
                    :placeholder="copy.columnNamePlaceholder"
                    autocomplete="off"
                  />
                  <Field.Error v-if="columnNameError">{{ columnNameError }}</Field.Error>
                </Field>
                <Field>
                  <Field.Label>{{ copy.typeLabel }}</Field.Label>
                  <ColumnTypeSelect
                    v-model:type="columnForm.type"
                    v-model:query="typeQuery"
                    :labels="labels"
                    searchable
                  />
                </Field>
                <Field>
                  <Field.Label>{{ copy.defaultValueLabel }}</Field.Label>
                  <Input
                    v-model="columnForm.defaultValue"
                    size="large"
                    class="w-full"
                    :placeholder="copy.nullPlaceholder"
                    autocomplete="off"
                  />
                  <Field.Description>{{ copy.defaultValueDescription }}</Field.Description>
                </Field>
              </div>
            </SettingsGroup>
            <SettingsGroup
              :label="copy.constraintsGroup"
              :hint="copy.constraintsGroupHint"
            >
              <div class="flex w-full min-w-0 flex-col gap-(--spacing-sm)">
                <Field orientation="horizontal">
                  <Field.Content>
                    <Field.Title>{{ copy.primaryKey }}</Field.Title>
                    <Field.Description>{{ copy.primaryKeyDescription }}</Field.Description>
                  </Field.Content>
                  <Switch
                    v-model="columnForm.primaryKey"
                    :aria-label="copy.primaryKey"
                  />
                </Field>
                <Field orientation="horizontal">
                  <Field.Content>
                    <Field.Title>{{ copy.notNull }}</Field.Title>
                    <Field.Description>{{
                      columnForm.primaryKey ? copy.notNullAlwaysOn : copy.notNullDescription
                    }}</Field.Description>
                  </Field.Content>
                  <Switch
                    :model-value="columnForm.notNull || columnForm.primaryKey"
                    :disabled="columnForm.primaryKey"
                    :aria-label="copy.notNull"
                    @update:model-value="(value) => (columnForm.notNull = !!value)"
                  />
                </Field>
              </div>
            </SettingsGroup>
          </fieldset>
        </PanelBody>
        <DrawerFormFooter
          :submit-label="copy.addSubmit"
          :labels="labels"
          :submitting="submitting"
          @cancel="open = false"
        />
      </form>
    </DrawerContent>
  </Drawer>
</template>
