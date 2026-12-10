<script setup lang="ts">
  import AttributeEditor from '@aziontech/ui/attribute-editor'
  import Select from '@aziontech/ui/select'
  import SettingsGroup from '@aziontech/ui/settings-group'
  import { computed } from 'vue'

  import type { SchemaEditorRelation, SchemaEditorTable } from '../edit-schema.vue'
  import { onDeleteOptions } from '../lib/column-types'
  import { type DraftColumn, relationDefinition } from '../lib/draft-table'
  import { SCHEMA_COPY, type SchemaCopy } from '../lib/schema-copy'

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
        <template #cell-column="{ index, invalid }">
          <Select
            v-model="relations[index].column"
            size="large"
            class="w-full"
            :placeholder="copy.columnPlaceholder"
            :invalid="invalid"
          >
            <Select.Trigger />
            <Select.Content>
              <Select.Item
                v-for="column in columns"
                :key="column.key"
                :value="column.name.trim()"
                >{{ column.name.trim() }}</Select.Item
              >
            </Select.Content>
          </Select>
        </template>
        <template #cell-table="{ index, invalid }">
          <Select
            v-model="relations[index].table"
            size="large"
            class="w-full"
            :placeholder="copy.tablePlaceholder"
            :invalid="invalid"
            @update:model-value="relations[index].references = ''"
          >
            <Select.Trigger />
            <Select.Content>
              <Select.Item
                v-for="item in tables"
                :key="item.name"
                :value="item.name"
                >{{ item.name }}</Select.Item
              >
            </Select.Content>
          </Select>
        </template>
        <template #cell-references="{ item, index, invalid }">
          <Select
            v-model="relations[index].references"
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
        <template #cell-onDelete="{ index }">
          <Select
            v-model="relations[index].onDelete"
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
