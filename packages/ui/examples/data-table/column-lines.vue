<script setup>
  import DataTable from '@aziontech/ui/data-table'
  import TableCellStatus from '@aziontech/ui/table-cell-status'

  const rows = [
    { id: '1001', name: 'storefront', status: 'Live', region: 'North America', requests: '1.2M' },
    { id: '1002', name: 'checkout-api', status: 'Live', region: 'Europe', requests: '860K' },
    { id: '1003', name: 'docs-site', status: 'Inactive', region: 'South America', requests: '0' }
  ]

  const columns = [
    { accessorKey: 'name', header: 'Name', principal: true, divided: true },
    { accessorKey: 'status', header: 'Status', minWidth: 104, divided: true },
    { accessorKey: 'region', header: 'Region', minWidth: 96, divided: true },
    { accessorKey: 'requests', header: 'Requests', align: 'end', divided: true }
  ]
</script>

<template>
  <DataTable
    :data="rows"
    :columns="columns"
    row-key="id"
    bordered
    aria-label="Workloads"
  >
    <template #cell-status="{ value }">
      <TableCellStatus
        :label="value"
        :severity="value === 'Live' ? 'success' : 'neutral'"
      />
    </template>
  </DataTable>
</template>
