<script setup lang="ts">
  import AttributeEditor from '@aziontech/ui/attribute-editor'
  import Button from '@aziontech/ui/button'
  import Checkbox from '@aziontech/ui/checkbox'
  import FieldError from '@aziontech/ui/field-error'
  import Input from '@aziontech/ui/input'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { computed } from 'vue'

  import { columnDefinition, type DraftColumn } from '../lib/draft-table'
  import { SCHEMA_COPY, type SchemaCopy } from '../lib/schema-copy'
  import ColumnTypeSelect from './column-type-select.vue'

  const props = withDefaults(
    defineProps<{
      errors: (Record<string, string> | undefined)[]
      error: string
      disabled: boolean
      newItem: () => DraftColumn
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<SchemaCopy>
    }>(),
    { labels: () => ({}) }
  )

  const columns = defineModel<DraftColumn[]>('columns', { required: true })
  const query = defineModel<string>('query', { required: true })

  const copy = computed<SchemaCopy>(() => ({ ...SCHEMA_COPY, ...props.labels }))
</script>

<template>
  <SettingsGroup
    :label="copy.columnsGroup"
    :hint="copy.columnsGroupHint"
  >
    <div class="flex w-full min-w-0 flex-col gap-(--spacing-sm)">
      <div class="flex flex-wrap items-center gap-(--spacing-xs)">
        <Button
          type="button"
          :label="copy.aboutDataTypes"
          :aria-label="copy.aboutDataTypesNewTab"
          variant="outline"
          size="small"
          icon="az az-external-link"
          href="https://www.azion.com/en/documentation/"
          target="_blank"
        />
      </div>
      <AttributeEditor
        v-model:items="columns"
        :definition="columnDefinition(copy)"
        :errors="errors"
        :new-item="newItem"
        :min-items="1"
        :disabled="disabled"
        reorderable
        size="large"
        :add-button-label="copy.addColumn"
        :remove-button-label="copy.removeColumn"
        :aria-label="copy.columnsLabel"
      >
        <template #cell-name="{ index, invalid }">
          <Input
            v-model="columns[index].name"
            size="large"
            class="w-full"
            :placeholder="copy.columnNamePlaceholder"
            :invalid="invalid"
          />
        </template>
        <template #cell-type="{ index }">
          <ColumnTypeSelect
            v-model:type="columns[index].type"
            v-model:query="query"
            :labels="labels"
            searchable
          />
        </template>
        <template #cell-defaultValue="{ index }">
          <Input
            v-model="columns[index].defaultValue"
            size="large"
            class="w-full"
            :placeholder="copy.nullPlaceholder"
          />
        </template>
        <template #cell-primaryKey="{ index }">
          <Checkbox v-model="columns[index].primaryKey" />
        </template>
      </AttributeEditor>
      <FieldError v-if="error">{{ error }}</FieldError>
    </div>
  </SettingsGroup>
</template>
