<script setup lang="ts">
  // CANARY — must keep failing azion-ui/prefer-table-cell-category (a constant Tag in a DataTable cell is a category).
  import DataTable from '@aziontech/ui/data-table'
  import Tag from '@aziontech/ui/tag'

  const rows = [{ environment: 'Production' }]
  const columns = [{ accessorKey: 'environment', header: 'Environment' }]
</script>

<template>
  <DataTable
    :data="rows"
    :columns="columns"
  >
    <template #cell-environment="{ value }">
      <Tag
        :label="value"
        severity="info"
      />
    </template>
  </DataTable>
</template>
