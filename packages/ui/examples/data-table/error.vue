<script setup>
  import DataTable from '@aziontech/ui/data-table'
  import { ref } from 'vue'

  const columns = [
    { accessorKey: 'name', header: 'Name' },
    { accessorKey: 'status', header: 'Status', minWidth: 112 },
    { accessorKey: 'modified', header: 'Last Modified', grow: 2 }
  ]

  const error = ref('The workloads service did not answer. Check your connection and try again.')
  const loading = ref(false)

  const onRetry = () => {
    error.value = ''
    loading.value = true
  }
</script>

<template>
  <DataTable
    :data="[]"
    :columns="columns"
    row-key="id"
    :error="error"
    :loading="loading"
    bordered
    @retry="onRetry"
  />
</template>
