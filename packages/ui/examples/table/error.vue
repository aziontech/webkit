<script setup>
  import Table from '@aziontech/ui/table'
  import { ref } from 'vue'

  const items = [
    { id: '1001', name: 'Workload Alpha', status: 'Active' },
    { id: '1002', name: 'Workload Bravo', status: 'Inactive' }
  ]
  const error = ref('Could not load the workloads. Check your connection.')
  const rows = ref([])
  const retry = () => {
    error.value = ''
    rows.value = items
  }
</script>

<template>
  <Table
    bordered
    aria-label="Workloads"
    :error="error"
    @retry="retry"
  >
    <Table.Header>
      <Table.Row>
        <Table.HeadCell principal>Name</Table.HeadCell>
        <Table.HeadCell>Status</Table.HeadCell>
      </Table.Row>
    </Table.Header>
    <Table.Body>
      <Table.Row
        v-for="item in rows"
        :key="item.id"
      >
        <Table.Cell principal
          ><span class="min-w-0 flex-1 truncate">{{ item.name }}</span></Table.Cell
        >
        <Table.Cell
          ><span class="min-w-0 flex-1 truncate">{{ item.status }}</span></Table.Cell
        >
      </Table.Row>
    </Table.Body>
  </Table>
</template>
