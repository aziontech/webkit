<script setup>
  import Table from '@aziontech/ui/table'
</script>

<template>
  <Table
    bordered
    aria-label="Workloads"
    empty-title="No workloads yet"
    empty-description="Create a workload to serve your first application."
  >
    <Table.Header>
      <Table.Row>
        <Table.HeadCell principal>Name</Table.HeadCell>
        <Table.HeadCell>Status</Table.HeadCell>
        <Table.HeadCell>Last Editor</Table.HeadCell>
      </Table.Row>
    </Table.Header>
    <Table.Body />
  </Table>
</template>
