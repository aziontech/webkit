<script setup lang="ts">
  import Table from '@aziontech/ui/table'
  import TableCellLink from '@aziontech/ui/table-cell-link'
  import TableCellStatus from '@aziontech/ui/table-cell-status'
  import { ref } from 'vue'

  const rules = [
    { id: 'r-1', name: 'Redirect www', status: 'Active' },
    { id: 'r-2', name: 'Cache bypass for /api', status: 'Active' },
    { id: 'r-3', name: 'Docs rewrite', status: 'Inactive' }
  ]

  const opened = ref('')
</script>

<template>
  <div class="flex w-full flex-col gap-(--spacing-sm)">
    <Table
      bordered
      aria-label="Rules"
    >
      <Table.Header>
        <Table.Row>
          <Table.HeadCell :grow="2">Name</Table.HeadCell>
          <Table.HeadCell>Status</Table.HeadCell>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        <Table.Row
          v-for="rule in rules"
          :key="rule.id"
        >
          <Table.Cell :grow="2">
            <TableCellLink
              :label="rule.name"
              icon="az az-settings"
              clickable
              :active="opened === rule.name"
              @click="opened = rule.name"
            />
          </Table.Cell>
          <Table.Cell>
            <TableCellStatus
              :label="rule.status"
              :severity="rule.status === 'Active' ? 'success' : 'neutral'"
            />
          </Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table>
    <p class="m-0 text-body-sm text-(--text-muted)">
      {{ opened ? `Editing ${opened}` : 'Select a rule to edit it.' }}
    </p>
  </div>
</template>
