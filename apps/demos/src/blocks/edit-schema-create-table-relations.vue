<script setup lang="ts">
  import AttributeEditor from '@aziontech/ui/attribute-editor'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { computed } from 'vue'

  import { onDeleteOptions } from './edit-schema.column-types'
  import { type DraftColumn, relationDefinition } from './edit-schema.draft-table'
  import { SCHEMA_COPY, type SchemaCopy } from './edit-schema.schema-copy'
  import type { SchemaEditorRelation, SchemaEditorTable } from './edit-schema.vue'

  const props = withDefaults(
    defineProps<{
      tables: SchemaEditorTable[]
      columns: DraftColumn[]
      errors: (Record<string, string> | undefined)[]
      disabled: boolean
      newItem: () => SchemaEditorRelation
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<SchemaCopy>
    }>(),
    { labels: () => ({}) }
  )

  const relations = defineModel<SchemaEditorRelation[]>('relations', { required: true })

  const copy = computed<SchemaCopy>(() => ({ ...SCHEMA_COPY, ...props.labels }))

  const columnOptions = computed(() =>
    props.columns.map((column) => ({ value: column.key, label: column.name.trim() }))
  )
  const columnKeyOf = (relation: SchemaEditorRelation) =>
    props.columns.some((column) => column.key === relation.column) ? relation.column : ''

  const referenceColumns = (relation: SchemaEditorRelation) =>
    props.tables.find((item) => item.name === relation.table)?.columns ?? []
</script>

<template>
  <SettingsGroup
    :label="copy.foreignKeysGroup"
    :hint="copy.foreignKeysGroupHint"
  >
    <div class="flex w-full min-w-0 flex-col gap-(--spacing-sm)">
      <AttributeEditor
        v-model:items="relations"
        :definition="relationDefinition(copy)"
        :errors="errors"
        :new-item="newItem"
        :disabled="disabled"
        size="large"
        :add-button-label="copy.addForeignKey"
        :remove-button-label="copy.removeForeignKey"
        :empty-title="copy.noForeignKeys"
        :aria-label="copy.foreignKeysLabel"
      >
        <template #cell-column="{ item, invalid }">
          <Select
            :model-value="columnKeyOf(item)"
            :options="columnOptions"
            size="large"
            class="w-full"
            :placeholder="copy.columnPlaceholder"
            :invalid="invalid"
            @update:model-value="(key: string) => (item.column = key)"
          >
            <Select.Trigger />
            <Select.Content />
          </Select>
        </template>
        <template #cell-table="{ item, invalid }">
          <Select
            v-model="item.table"
            size="large"
            class="w-full"
            :placeholder="copy.tablePlaceholder"
            :invalid="invalid"
            @update:model-value="item.references = ''"
          >
            <Select.Trigger />
            <Select.Content>
              <Select.Item
                v-for="table in tables"
                :key="table.name"
                :value="table.name"
                >{{ table.name }}</Select.Item
              >
            </Select.Content>
          </Select>
        </template>
        <template #cell-references="{ item, invalid }">
          <Select
            v-model="item.references"
            size="large"
            class="w-full"
            :placeholder="copy.columnPlaceholder"
            :invalid="invalid"
            :disabled="!item.table"
          >
            <Select.Trigger />
            <Select.Content>
              <Select.Item
                v-for="column in referenceColumns(item)"
                :key="column.name"
                :value="column.name"
                >{{ column.name }}</Select.Item
              >
            </Select.Content>
          </Select>
        </template>
        <template #cell-onDelete="{ item }">
          <Select
            v-model="item.onDelete"
            size="large"
            class="w-full"
          >
            <Select.Trigger />
            <Select.Content>
              <Select.Item
                v-for="option in onDeleteOptions(copy)"
                :key="option.value"
                :value="option.value"
                >{{ option.label }}</Select.Item
              >
            </Select.Content>
          </Select>
        </template>
      </AttributeEditor>
    </div>
  </SettingsGroup>
</template>
