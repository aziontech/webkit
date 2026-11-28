<script setup>
  import DataTable from '@aziontech/ui/data-table'
  import { ref } from 'vue'

  const columns = [
    { accessorKey: 'name', header: 'Name' },
    { accessorKey: 'status', header: 'Status' },
    { accessorKey: 'modified', header: 'Last Modified', grow: 2 }
  ]

  const error = ref('The workloads service did not answer. Check your connection and try again.')
  const loading = ref(false)

  const onRefresh = () => {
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
    @refresh="onRefresh"
  />
</template>
