<script setup lang="ts">
  import Card from '@aziontech/ui/card'
  import DataTable from '@aziontech/ui/data-table'
  import DropdownMenu, { type DropdownMenuItemValue } from '@aziontech/ui/dropdown-menu'
  import { type TableColumn } from '@aziontech/ui/table'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import TableCellId from '@aziontech/ui/table-cell-id'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import TableCellTime from '@aziontech/ui/table-cell-time'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { type ResourceNode, statusSeverity, types } from './account-hierarchy.hierarchy-model'
  import type { AccountHierarchyResource } from './account-hierarchy.vue'
  import HierarchyResourceMark from './account-hierarchy-hierarchy-resource-mark.vue'

  export interface HierarchyResourcesTableProps {
    /** The tree the table shows, pruned by the search. */
    visibleTree: ResourceNode[]
    /** The id of the workspace the person is in. */
    currentId: string
    /** A request is in flight. */
    loading: boolean
    /** The inspector sits beside the table: ID and Last accessed move into it. */
    compact: boolean
    /** Fixed height of the table; the rows scroll inside it. Empty grows with the rows. */
    maxHeight?: string
    /** Workspace names are links that switch to the workspace. */
    switchable?: boolean
  }

  const props = withDefaults(defineProps<HierarchyResourcesTableProps>(), {
    maxHeight: '',
    switchable: false
  })

  const tableExpanded = defineModel<string[]>('openKeys', { required: true })

  const emit = defineEmits<{
    'row-action': [
      event: MouseEvent | KeyboardEvent,
      value: DropdownMenuItemValue,
      row: AccountHierarchyResource
    ]
    'row-click': [event: MouseEvent | KeyboardEvent, row: AccountHierarchyResource]
    switch: [event: MouseEvent, row: AccountHierarchyResource]
  }>()

  const onRowAction = (
    event: MouseEvent | KeyboardEvent,
    value: DropdownMenuItemValue,
    row: AccountHierarchyResource
  ) => emit('row-action', event, value, row)

  const columns: TableColumn[] = [
    { accessorKey: 'name', header: 'Name', principal: true, grow: 3 },
    { accessorKey: 'id', header: 'ID', minWidth: 160, narrow: false },
    { accessorKey: 'type', header: 'Type', minWidth: 136 },
    { accessorKey: 'lastAccessed', header: 'Last accessed', minWidth: 120 },
    { accessorKey: 'status', header: 'Status', minWidth: 112 },
    { id: 'actions', type: 'action', hideable: false }
  ]

  const compactVisibility: Record<string, boolean> = { id: false, lastAccessed: false }
  const columnVisibility = computed<Record<string, boolean>>(() =>
    props.compact ? compactVisibility : {}
  )
</script>

<template>
  <Card :padded="false">
    <template #default>
      <DataTable
        v-model:open-keys="tableExpanded"
        :data="visibleTree"
        :columns="columns"
        :get-sub-rows="(row) => row.children"
        :loading="loading"
        row-key="id"
        :bordered="false"
        :max-height="maxHeight"
        aria-label="Resources"
        :column-visibility="columnVisibility"
        @row-click="(event, row) => emit('row-click', event, row)"
        @row-remove="(event, row) => onRowAction(event, 'delete', row)"
      >
        <template #cell-name="{ row }">
          <span class="flex min-w-0 items-center gap-(--spacing-xs)">
            <HierarchyResourceMark :resource="row" />
            <TableCellLink
              v-if="switchable && row.type === 'workspace'"
              :label="row.name"
              clickable
              :active="row.id === currentId"
              class="min-w-0 max-w-fit"
              @click="(event: MouseEvent) => emit('switch', event, row)"
            />
            <span
              v-else
              class="flex min-w-0 flex-col"
            >
              <span class="truncate text-label-sm text-(--text-default)">{{ row.name }}</span>
              <span
                aria-hidden="true"
                data-slot="narrow-summary"
                class="truncate text-body-xs text-(--text-muted) sm:hidden"
                dir="ltr"
                >{{ row.id }}</span
              >
            </span>
            <Tag
              v-if="row.id === currentId"
              label="Current"
              severity="neutral"
              size="small"
              class="shrink-0"
            />
          </span>
        </template>
        <template #cell-id="{ row, value }">
          <TableCellId
            :value="value"
            :resource="types[row.type].label.toLowerCase()"
          />
        </template>
        <template #cell-type="{ value }">
          <Tag
            :label="types[value].label"
            :icon="types[value].icon"
            :variant="types[value].variant"
            :severity="types[value].severity"
            size="small"
          />
        </template>
        <template #cell-lastAccessed="{ value }">
          <TableCellTime :value="value" />
        </template>
        <template #cell-status="{ value }">
          <TableCellStatus
            :label="value"
            :severity="statusSeverity(value)"
          />
        </template>
        <template #header-actions>
          <span class="sr-only">Actions</span>
        </template>
        <template #cell-actions="{ row }">
          <TableCellActions
            :name="row.name"
            @select="(event, value) => onRowAction(event, value, row)"
          >
            <DropdownMenu.Group>
              <DropdownMenu.Item
                key="dropdown-menu.item-1"
                v-if="row.type === 'workspace' && row.id !== currentId"
                value="switch"
                label="Switch to workspace"
                icon="az az-sort"
              />
              <DropdownMenu.Item
                key="dropdown-menu.item-2"
                v-else-if="row.type === 'organization'"
                value="create-group"
                label="Create group"
                icon="az az-plus"
              />
              <DropdownMenu.Item
                key="dropdown-menu.item-3"
                v-else-if="row.type === 'group'"
                value="create-workspace"
                label="Create workspace"
                icon="az az-plus"
              />
              <DropdownMenu.Item
                value="details"
                label="View details"
              />
              <DropdownMenu.Item
                value="move"
                label="Move"
              />
              <DropdownMenu.Item
                value="labels"
                label="Edit labels"
              />
            </DropdownMenu.Group>
            <DropdownMenu.Group>
              <DropdownMenu.Item
                value="delete"
                label="Delete"
                severity="danger"
              />
            </DropdownMenu.Group>
          </TableCellActions>
        </template>
      </DataTable>
    </template>
  </Card>
</template>
