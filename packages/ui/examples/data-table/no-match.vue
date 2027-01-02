<script setup>
  import DataTable from '@aziontech/ui/data-table'
  import DataTableEmpty from '@aziontech/ui/data-table-empty'
  import TableSearch from '@aziontech/ui/table-search'
  import { ref } from 'vue'

  const rows = [
    { id: 'w-1', name: 'acme-store', status: 'Active', modified: '2026-11-20' },
    { id: 'w-2', name: 'docs-site', status: 'Active', modified: '2026-11-18' },
    { id: 'w-3', name: 'site-assets', status: 'Inactive', modified: '2026-11-02' }
  ]

  const columns = [
    { accessorKey: 'name', header: 'Name' },
    { accessorKey: 'status', header: 'Status', minWidth: 112 },
    { accessorKey: 'modified', header: 'Last Modified', grow: 2 }
  ]

  const search = ref('staging')
</script>

<template>
  <DataTable
    :data="rows"
    :columns="columns"
    row-key="id"
    bordered
  >
    <template #toolbar>
      <TableSearch
        v-model="search"
        placeholder="Search workloads"
      />
    </template>
    <template #empty>
      <DataTableEmpty
        empty-title="No workloads yet"
        no-match="No workloads match your search"
      />
    </template>
  </DataTable>
</template>
