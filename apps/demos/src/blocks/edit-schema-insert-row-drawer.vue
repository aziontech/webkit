<script setup lang="ts">
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import Field from '@aziontech/ui/field'
  import Input from '@aziontech/ui/input'
  import PanelBody from '@aziontech/ui/panel-body'
  import PanelHeader from '@aziontech/ui/panel-header'
  import { computed, reactive, ref, watch } from 'vue'

  import { INTEGER_TYPES } from './edit-schema.column-types'
  import { SCHEMA_COPY, type SchemaCopy } from './edit-schema.schema-copy'
  import type { SchemaEditorColumn, SchemaEditorTable } from './edit-schema.vue'
  import DrawerFormFooter from './edit-schema-drawer-form-footer.vue'

  const props = withDefaults(
    defineProps<{
      table: SchemaEditorTable | undefined
      submitting: boolean
      defaultRow: Record<string, string> | undefined
      defaultSubmitted: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<SchemaCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    submit: [event: Event, values: Record<string, string>]
  }>()

  const open = defineModel<boolean>('open', { required: true })

  const copy = computed<SchemaCopy>(() => ({ ...SCHEMA_COPY, ...props.labels }))

  const rowForm = reactive<Record<string, string>>({ ...props.defaultRow })
  const rowSubmitted = ref(props.defaultSubmitted)
  const isAuto = (column: SchemaEditorColumn) =>
    column.primaryKey && INTEGER_TYPES.includes(column.type)
  const isRequired = (column: SchemaEditorColumn) =>
    column.notNull && !isAuto(column) && !column.defaultValue
  const rowError = (column: SchemaEditorColumn) =>
    rowSubmitted.value && isRequired(column) && !String(rowForm[column.name] ?? '').trim()
      ? copy.value.cannotBeNull(column.name)
      : ''
  const rowHint = (column: SchemaEditorColumn) => {
    if (isAuto(column)) return copy.value.generatedHint
    if (column.defaultValue) return copy.value.usesDefaultHint(column.defaultValue)
    return column.notNull ? '' : copy.value.storesNullHint
  }

  watch(open, (isOpen) => {
    if (!isOpen) return
    for (const key of Object.keys(rowForm)) delete rowForm[key]
    for (const column of props.table?.columns ?? []) rowForm[column.name] = ''
    rowSubmitted.value = false
  })

  const submit = (event: Event) => {
    rowSubmitted.value = true
    if (props.submitting || !props.table) return
    if (props.table.columns.some((column) => rowError(column))) return
    emit('submit', event, { ...rowForm })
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
        :aria-label="copy.insertRow"
        novalidate
        @submit.prevent="submit"
      >
        <PanelHeader class="w-full">
          <div class="flex min-w-0 flex-col gap-(--spacing-2xs)">
            <DrawerTitle>{{ copy.insertRow }}</DrawerTitle>
            <p class="text-body-sm text-(--text-muted)">
              {{ copy.insertRowDescription(table?.name ?? '') }}
            </p>
          </div>
        </PanelHeader>
        <PanelBody>
          <fieldset
            class="m-0 flex min-w-0 flex-col gap-(--spacing-md) border-0 p-0"
            :disabled="submitting"
          >
            <legend class="sr-only">{{ copy.insertRow }}</legend>
            <Field
              v-for="column in table?.columns ?? []"
              :key="column.name"
              :invalid="!!rowError(column)"
              :required="isRequired(column)"
              :disabled="isAuto(column)"
              :readonly="isAuto(column)"
            >
              <div class="flex min-w-0 items-center justify-between gap-(--spacing-xs)">
                <Field.Label>{{ column.name }}</Field.Label>
                <span class="shrink-0 text-body-xs text-(--text-muted)">{{ column.type }}</span>
              </div>
              <Input
                v-model="rowForm[column.name]"
                size="large"
                class="w-full"
                :placeholder="
                  isAuto(column)
                    ? copy.generatedPlaceholder
                    : column.defaultValue || (column.notNull ? '' : copy.nullPlaceholder)
                "
                autocomplete="off"
              />
              <Field.Description v-if="rowHint(column)">{{ rowHint(column) }}</Field.Description>
              <Field.Error v-if="rowError(column)">{{ rowError(column) }}</Field.Error>
            </Field>
          </fieldset>
        </PanelBody>
        <DrawerFormFooter
          :submit-label="copy.insertSubmit"
          :labels="labels"
          :submitting="submitting"
          @cancel="open = false"
        />
      </form>
    </DrawerContent>
  </Drawer>
</template>
