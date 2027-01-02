<script setup>
  import Button from '@aziontech/ui/button'
  import DataTable from '@aziontech/ui/data-table'
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import DropdownMenuRoot from '@aziontech/ui/dropdown-menu-root'
  import DropdownMenuTrigger from '@aziontech/ui/dropdown-menu-trigger'
  import EmptyState from '@aziontech/ui/empty-state'
  import IconButton from '@aziontech/ui/icon-button'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import { ref } from 'vue'

  const rows = []

  const columns = [
    { accessorKey: 'name', header: 'Name' },
    { accessorKey: 'status', header: 'Status', minWidth: 112 },
    { accessorKey: 'id', header: 'ID', minWidth: 96, sortable: false },
    { accessorKey: 'editor', header: 'Last Editor', sortable: false, grow: 2 },
    { accessorKey: 'modified', header: 'Last Modified', grow: 2 },
    { id: 'actions', header: '', type: 'action', sortable: false }
  ]

  const sorting = ref([])

  const rowActionGroups = [
    [
      { value: 'view', label: 'View details', icon: 'az az-eye' },
      { value: 'edit', label: 'Edit', icon: 'az az-pencil' },
      { value: 'duplicate', label: 'Duplicate', icon: 'az az-copy' }
    ],
    [{ value: 'delete', label: 'Delete', icon: 'az az-trash', severity: 'danger' }]
  ]

  const statusSeverity = (status) =>
    status === 'Active' ? 'success' : status === 'Degraded' ? 'warning' : 'danger'

  const onRowClick = (_event, _row) => {}
  const onRowAction = (_payload) => {}
</script>

<template>
  <DataTable
    :data="rows"
    :columns="columns"
    row-key="id"
    sortable
    bordered
    v-model:sorting="sorting"
    @row-click="onRowClick"
  >
    <template #empty>
      <EmptyState
        title="No workloads yet"
        description="Create a workload to serve your application from Azion."
        icon="az az-inbox"
        size="small"
      >
        <template #actions>
          <Button
            label="Create workload"
            icon="az az-plus"
            size="small"
          />
        </template>
      </EmptyState>
    </template>
    <template #cell-name="{ row, value }">
      <TableCellLink
        :label="value"
        :to="`/workloads/${row.id}`"
        destination="Workloads"
      />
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
      <DropdownMenuRoot @select="(_event, value) => onRowAction({ id: row.id, action: { value } })">
        <DropdownMenuTrigger>
          <IconButton
            icon="az az-ellipsis"
            :aria-label="`Actions for ${row.name}`"
            variant="outline"
            size="small"
          />
        </DropdownMenuTrigger>
        <DropdownMenuGroup
          v-for="(group, gi) in rowActionGroups"
          :key="gi"
        >
          <DropdownMenuItem
            v-for="option in group"
            :key="option.value"
            :value="option.value"
            :label="option.label"
            :severity="option.severity"
          >
            <template #leading
              ><i
                :class="option.icon"
                aria-hidden="true"
            /></template>
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuRoot>
    </template>
  </DataTable>
</template>
