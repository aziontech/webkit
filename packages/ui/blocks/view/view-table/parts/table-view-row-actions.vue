<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/data-table'
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import TableCellActions from '@aziontech/ui/table-cell-actions'

  export interface TableViewRowActionsProps {
    /** The row's name, naming the menu. */
    name: string
  }

  defineProps<TableViewRowActionsProps>()

  const emit = defineEmits<{
    select: [event: Event, value: DropdownMenuItemValue]
  }>()

  const actions = [
    { value: 'deploy', label: 'Deploy', icon: 'az az-cloud-upload' },
    { value: 'view', label: 'View details', icon: 'az az-eye' },
    { value: 'duplicate', label: 'Clone', icon: 'az az-copy' }
  ]
</script>

<template>
  <TableCellActions
    :name="name"
    @select="(event, value) => emit('select', event, value)"
  >
    <DropdownMenuGroup>
      <DropdownMenuItem
        v-for="action in actions"
        :key="action.value"
        :value="action.value"
        :label="action.label"
      >
        <template #leading
          ><i
            :class="action.icon"
            aria-hidden="true"
        /></template>
      </DropdownMenuItem>
    </DropdownMenuGroup>
    <DropdownMenuGroup>
      <DropdownMenuItem
        value="delete"
        label="Delete"
        severity="danger"
      >
        <template #leading
          ><i
            class="az az-trash"
            aria-hidden="true"
        /></template>
      </DropdownMenuItem>
    </DropdownMenuGroup>
  </TableCellActions>
</template>
