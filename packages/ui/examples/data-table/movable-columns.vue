<script setup>
  import DataTable from '@aziontech/ui/data-table'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import { computed, ref } from 'vue'

  const rows = [
    {
      id: '1001',
      name: 'Workload Alpha',
      status: 'Active',
      editor: 'user1@example.com',
      modified: 'Jan 1, 2026, 09:00 AM'
    },
    {
      id: '1002',
      name: 'Workload Bravo',
      status: 'Inactive',
      editor: 'user2@example.com',
      modified: 'Jan 2, 2026, 09:00 AM'
    },
    {
      id: '1003',
      name: 'Workload Charlie',
      status: 'Degraded',
      editor: 'user3@example.com',
      modified: 'Jan 3, 2026, 09:00 AM'
    }
  ]

  const baseColumns = [
    { accessorKey: 'name', header: 'Name', frozen: 'start', width: 220 },
    { accessorKey: 'status', header: 'Status', minWidth: 112, movable: true },
    { accessorKey: 'id', header: 'ID', minWidth: 96, sortable: false, movable: true },
    { accessorKey: 'editor', header: 'Last Editor', sortable: false, grow: 2, movable: true },
    { accessorKey: 'modified', header: 'Last Modified', grow: 2, movable: true }
  ]

  const order = ref(baseColumns.map((column) => column.accessorKey))
  const sorting = ref([])

  const columns = computed(() =>
    order.value.map((id) => baseColumns.find((column) => column.accessorKey === id))
  )

  const orderLabel = computed(() => columns.value.map((column) => column.header).join(', '))

  const onColumnMove = (_event, column) => {
    order.value = column.order
  }

  const statusSeverity = (status) =>
    status === 'Active' ? 'success' : status === 'Degraded' ? 'warning' : 'danger'
</script>

<template>
  <div class="flex flex-col gap-(--spacing-sm)">
    <DataTable
      :data="rows"
      :columns="columns"
      row-key="id"
      sortable
      v-model:sorting="sorting"
      @column-move="onColumnMove"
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
    </DataTable>
    <p class="text-body-sm text-(--text-muted)">Column order: {{ orderLabel }}</p>
  </div>
</template>
