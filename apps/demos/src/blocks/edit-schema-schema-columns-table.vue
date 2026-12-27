<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import Card from '@aziontech/ui/card'
  import type { TableColumn } from '@aziontech/ui/data-table'
  import DataTable from '@aziontech/ui/data-table'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import TableCellCategory from '@aziontech/ui/table-cell-category'
  import Tag from '@aziontech/ui/tag'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import { columnConstraints } from './edit-schema.column-constraints'
  import { SCHEMA_COPY, type SchemaCopy } from './edit-schema.schema-copy'
  import type { SchemaEditorTable } from './edit-schema.vue'

  const props = withDefaults(
    defineProps<{
      table: SchemaEditorTable | undefined
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<SchemaCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    'add-column': []
    'insert-row': []
    'create-table': []
    'table-action': [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
    'column-action': [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue, name: string]
  }>()

  const copy = computed<SchemaCopy>(() => ({ ...SCHEMA_COPY, ...props.labels }))

  const definitionColumns = computed<TableColumn[]>(() => [
    {
      accessorKey: 'name',
      header: copy.value.tableColumnHeader,
      principal: true,
      hideable: false
    },
    { accessorKey: 'type', header: copy.value.tableTypeHeader, minWidth: 120 },
    { accessorKey: 'constraints', header: copy.value.tableConstraintsHeader, grow: 2 },
    { id: 'actions', type: 'action', hideable: false }
  ])
  const definitionRows = computed(() =>
    (props.table?.columns ?? []).map((column) => ({
      name: column.name,
      id: column.name,
      type: column.type,
      constraints: columnConstraints(column).join(', ')
    }))
  )
</script>

<template>
  <EmptyState
    v-if="!table"
    size="medium"
    bordered
    icon="az az-table"
    :title="copy.noTables"
    :description="copy.noTablesDescription"
    class="flex-1"
    data-testid="edit-schema__empty"
  >
    <template #actions>
      <Button
        :label="copy.createTable"
        variant="primary"
        size="medium"
        icon="az az-plus"
        @click="emit('create-table')"
      />
    </template>
  </EmptyState>
  <Card
    v-else
    :padded="false"
  >
    <template #default>
      <DataTable
        :data="definitionRows"
        :columns="definitionColumns"
        row-key="id"
        :bordered="false"
        :aria-label="copy.tableColumnsOf(table.name)"
      >
        <template #toolbar>
          <div class="flex w-full flex-wrap items-center gap-(--spacing-xs)">
            <div class="flex min-w-0 items-center gap-(--spacing-xs)">
              <i
                class="az az-table shrink-0 text-(--text-muted)"
                aria-hidden="true"
              />
              <span class="truncate text-heading-2xs text-(--text-default)">{{ table.name }}</span>
              <Tag
                :label="copy.tableRowCount(table.rowCount)"
                severity="neutral"
                size="small"
              />
            </div>
            <div class="ms-auto flex flex-wrap items-center gap-(--spacing-xs)">
              <Button
                :label="copy.addColumn"
                variant="outline"
                size="medium"
                icon="az az-plus"
                @click="emit('add-column')"
              />
              <Button
                :label="copy.insertRow"
                variant="primary"
                size="medium"
                icon="az az-plus"
                @click="emit('insert-row')"
              />
              <DropdownMenu
                side="bottom"
                align="end"
                @select="(event, value) => emit('table-action', event, value)"
              >
                <DropdownMenu.Trigger>
                  <Tooltip :content="copy.tableActions">
                    <IconButton
                      icon="az az-ellipsis"
                      variant="outline"
                      size="medium"
                      :aria-label="copy.tableActions"
                    />
                  </Tooltip>
                </DropdownMenu.Trigger>
                <DropdownMenu.Group>
                  <DropdownMenu.Item
                    value="create"
                    :label="copy.createTable"
                  >
                    <template #leading
                      ><i
                        class="az az-plus"
                        aria-hidden="true"
                    /></template>
                  </DropdownMenu.Item>
                </DropdownMenu.Group>
                <DropdownMenu.Group>
                  <DropdownMenu.Item
                    value="truncate"
                    :label="copy.truncateTable"
                  >
                    <template #leading
                      ><i
                        class="az az-eraser"
                        aria-hidden="true"
                    /></template>
                  </DropdownMenu.Item>
                </DropdownMenu.Group>
              </DropdownMenu>
            </div>
          </div>
        </template>
        <template #cell-name="{ value }">
          <span class="min-w-0 truncate text-body-code-sm">{{ value }}</span>
        </template>
        <template #cell-type="{ value }">
          <TableCellCategory :label="value" />
        </template>
        <template #cell-constraints="{ value }">
          <span class="text-body-sm text-(--text-muted)">{{ value || copy.noConstraints }}</span>
        </template>
        <template #cell-actions="{ row }">
          <TableCellActions
            :name="row.name"
            @select="(event, value) => emit('column-action', event, value, row.name)"
          >
            <DropdownMenu.Group>
              <DropdownMenu.Item
                value="alter"
                :label="copy.changeType"
              >
                <template #leading
                  ><i
                    class="az az-pencil"
                    aria-hidden="true"
                /></template>
              </DropdownMenu.Item>
            </DropdownMenu.Group>
          </TableCellActions>
        </template>
      </DataTable>
    </template>
  </Card>
</template>
