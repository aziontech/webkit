<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import DataTable, { type TableColumn } from '@aziontech/ui/data-table'
  import TableCellCategory from '@aziontech/ui/table-cell-category'
  import { computed } from 'vue'

  import { QUERY_EDITOR_COPY, type QueryEditorCopy } from './view-query-editor.query-editor-copy'
  import type { QueryEditorTable } from './view-query-editor.types'

  export interface TableDefinitionProps {
    /** The table whose columns the view lists. */
    table: QueryEditorTable
    /** Why adding a column is unavailable; set, Add column stays focusable, disabled, with this text as its reason. */
    addColumnDisabledReason?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<QueryEditorCopy>
  }

  const props = withDefaults(defineProps<TableDefinitionProps>(), {
    addColumnDisabledReason: '',
    labels: () => ({})
  })

  const emit = defineEmits<{
    'add-column': [event: MouseEvent, table: QueryEditorTable]
  }>()

  const copy = computed<QueryEditorCopy>(() => ({ ...QUERY_EDITOR_COPY, ...props.labels }))

  const schemaColumns = computed<TableColumn[]>(() => [
    { accessorKey: 'name', header: copy.value.schemaColumn, principal: true, hideable: false },
    { accessorKey: 'type', header: copy.value.schemaType, minWidth: 104 },
    { accessorKey: 'constraints', header: copy.value.schemaConstraints, grow: 2 }
  ])
  const schemaRows = computed(() => {
    return props.table.columns.map((column) => ({
      name: column.name,
      id: column.id,
      type: column.type,
      constraints: [column.primaryKey ? 'PRIMARY KEY' : '', column.notNull ? 'NOT NULL' : '']
        .filter(Boolean)
        .join(', ')
    }))
  })
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col gap-(--layout-group-gap) overflow-auto p-(--spacing-md)">
    <div class="flex items-center justify-between gap-(--spacing-sm)">
      <p class="text-heading-2xs text-(--text-default)">{{ copy.columnsHeading }}</p>
      <Button
        :label="copy.addColumn"
        variant="outline"
        size="medium"
        icon="az az-plus"
        :disabled="Boolean(addColumnDisabledReason)"
        :disabled-reason="addColumnDisabledReason"
        @click="(event: MouseEvent) => emit('add-column', event, table)"
      />
    </div>
    <Card :padded="false">
      <template #default>
        <DataTable
          :data="schemaRows"
          :columns="schemaColumns"
          row-key="id"
          :bordered="false"
        >
          <template #cell-name="{ value }">
            <span class="min-w-0 truncate">{{ value }}</span>
          </template>
          <template #cell-type="{ value }">
            <TableCellCategory :label="value" />
          </template>
          <template #cell-constraints="{ value }">
            <span class="text-body-sm text-(--text-muted)">{{ value || '—' }}</span>
          </template>
        </DataTable>
      </template>
    </Card>
  </div>
</template>
