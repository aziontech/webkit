<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/data-table'
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import TableCellActions from '@aziontech/ui/table-cell-actions'

  export interface RevocationListRowActionsProps {
    /** The list the menu acts on, read in the menu's accessible name. */
    name: string
  }

  defineProps<RevocationListRowActionsProps>()

  const emit = defineEmits<{
    select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  const everyday = [
    { value: 'view', label: 'View details', icon: 'az az-eye' },
    { value: 'replace', label: 'Replace', icon: 'az az-refresh' },
    { value: 'download', label: 'Download', icon: 'az az-download' }
  ]
</script>

<template>
  <TableCellActions
    :name="name"
    @select="(event, value) => emit('select', event, value)"
  >
    <DropdownMenuGroup>
      <DropdownMenuItem
        v-for="item in everyday"
        :key="item.value"
        :value="item.value"
        :label="item.label"
      >
        <template #leading
          ><i
            :class="item.icon"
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
