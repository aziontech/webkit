<script setup>
  import DataTable from '@aziontech/ui/data-table'
  import DataTableSkeleton from '@aziontech/ui/data-table-skeleton'

  const columns = [
    { accessorKey: 'name', header: 'Domain', principal: true, grow: 2 },
    { accessorKey: 'certificate', header: 'Certificate' },
    { accessorKey: 'status', header: 'Status' }
  ]
</script>

<template>
  <DataTable
    :data="[]"
    :columns="columns"
    row-key="id"
    loading
    bordered
    aria-label="Domains"
  >
    <template #loading>
      <DataTableSkeleton :rows="3" />
    </template>
  </DataTable>
</template>
