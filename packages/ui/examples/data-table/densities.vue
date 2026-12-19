<script setup>
  import DataTable from '@aziontech/ui/data-table'
  import TableCellStatus from '@aziontech/ui/table-cell-status'

  const rows = [
    { id: '1001', name: 'Workload Alpha', status: 'Active', modified: 'Jan 1, 2026, 09:00 AM' },
    { id: '1002', name: 'Workload Bravo', status: 'Inactive', modified: 'Jan 2, 2026, 09:00 AM' },
    { id: '1003', name: 'Workload Charlie', status: 'Degraded', modified: 'Jan 3, 2026, 09:00 AM' }
  ]

  const columns = [
    { accessorKey: 'name', header: 'Name' },
    { accessorKey: 'status', header: 'Status', minWidth: 112 },
    { accessorKey: 'modified', header: 'Last Modified', grow: 2 }
  ]

  const densities = ['comfortable', 'compact']

  const statusSeverity = (status) =>
    status === 'Active' ? 'success' : status === 'Degraded' ? 'warning' : 'danger'
</script>

<template>
  <div class="flex flex-col gap-(--spacing-md)">
    <div
      v-for="density in densities"
      :key="density"
      class="flex flex-col gap-(--spacing-xs)"
    >
      <span class="text-label-sm text-(--text-muted)">{{ density }}</span>
      <DataTable
        :data="rows"
        :columns="columns"
        :density="density"
        :aria-label="`Workloads, ${density}`"
        row-key="id"
        bordered
      >
        <template #cell-status="{ value }">
          <TableCellStatus
            :label="value"
            :severity="statusSeverity(value)"
          />
        </template>
      </DataTable>
    </div>
  </div>
</template>
