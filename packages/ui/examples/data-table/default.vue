<script setup>
  import ConfirmDialog from '@aziontech/ui/confirm-dialog'
  import DataTable from '@aziontech/ui/data-table'
  import DataTablePagination from '@aziontech/ui/data-table-pagination'
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import DropdownMenuRoot from '@aziontech/ui/dropdown-menu-root'
  import DropdownMenuTrigger from '@aziontech/ui/dropdown-menu-trigger'
  import IconButton from '@aziontech/ui/icon-button'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import { ref } from 'vue'

  const rows = ref([
    {
      id: '1001',
      name: 'Workload Alpha',
      status: 'Active',
      editor: 'user1@example.com',
      modified: 'Jan 1, 2026, 09:00 AM',
      protocol: 'HTTP & HTTPS',
      domains: 2,
      origins: 1,
      created: 'Dec 1, 2025, 10:00 AM'
    },
    {
      id: '1002',
      name: 'Workload Bravo',
      status: 'Inactive',
      editor: 'user2@example.com',
      modified: 'Jan 2, 2026, 09:00 AM',
      protocol: 'HTTP',
      domains: 1,
      origins: 2,
      created: 'Dec 2, 2025, 10:00 AM'
    },
    {
      id: '1003',
      name: 'Workload Charlie',
      status: 'Degraded',
      editor: 'user3@example.com',
      modified: 'Jan 3, 2026, 09:00 AM',
      protocol: 'gRPC',
      domains: 3,
      origins: 1,
      created: 'Dec 3, 2025, 10:00 AM'
    }
  ])

  const columns = [
    { accessorKey: 'name', header: 'Name', minWidth: 144 },
    { accessorKey: 'status', header: 'Status', minWidth: 112 },
    { accessorKey: 'id', header: 'ID', sortable: false },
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

  const route = ref('')
  const pending = ref(null)
  const confirming = ref(false)

  const open = (row) => (route.value = `/workloads/${row.id}`)
  const onRowClick = (_event, row) => open(row)
  const onRowAction = ({ row, value }) => {
    if (value === 'view') open(row)
    else if (value === 'edit') route.value = `/workloads/${row.id}/edit`
    else if (value === 'duplicate') {
      const id = String(Math.max(...rows.value.map((entry) => Number(entry.id))) + 1)
      rows.value = [...rows.value, { ...row, id, name: `${row.name} (copy)` }]
    } else if (value === 'delete') {
      pending.value = row
      confirming.value = true
    }
  }
  const remove = () => {
    rows.value = rows.value.filter((entry) => entry.id !== pending.value?.id)
    confirming.value = false
  }
</script>

<template>
  <div class="flex flex-col gap-(--spacing-sm)">
    <DataTable
      :data="rows"
      :columns="columns"
      row-key="id"
      sortable
      bordered
      v-model:sorting="sorting"
      @row-click="onRowClick"
    >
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
        <DropdownMenuRoot @select="(event, value) => onRowAction({ row, value })">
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
      <template #pagination>
        <DataTablePagination :page-size="5" />
      </template>
    </DataTable>
    <p
      v-if="route"
      class="text-body-sm text-(--text-muted)"
      data-testid="data-table-default-route"
    >
      Route: {{ route }}
    </p>
    <ConfirmDialog
      v-model:open="confirming"
      :title="`Delete ${pending?.name ?? 'workload'}`"
      description="The workload stops serving traffic as soon as it is deleted. This cannot be undone."
      confirm-label="Delete workload"
      variant="danger"
      @confirm="remove"
    />
  </div>
</template>
