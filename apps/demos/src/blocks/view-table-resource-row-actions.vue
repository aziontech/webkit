<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/data-table'
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import { computed } from 'vue'

  import { TABLE_COPY, type TableCopy } from './view-table.table-copy'

  export interface ViewTableRowActionsProps {
    /** The resource the menu acts on, read in the menu's accessible name. */
    name: string
    /** Address of the Events page filtered to this resource; left out, View in Events is hidden. */
    eventsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<TableCopy>
  }

  const props = withDefaults(defineProps<ViewTableRowActionsProps>(), {
    eventsHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  const copy = computed<TableCopy>(() => ({ ...TABLE_COPY, ...props.labels }))
</script>

<template>
  <TableCellActions
    :name="name"
    @select="(event, value) => emit('select', event, value)"
  >
    <DropdownMenuGroup>
      <DropdownMenuItem
        value="deploy"
        :label="copy.deploy"
      >
        <template #leading
          ><i
            class="az az-cloud-upload"
            aria-hidden="true"
        /></template>
      </DropdownMenuItem>
      <DropdownMenuItem
        value="view"
        :label="copy.viewDetails"
      >
        <template #leading
          ><i
            class="az az-eye"
            aria-hidden="true"
        /></template>
      </DropdownMenuItem>
      <DropdownMenuItem
        value="duplicate"
        :label="copy.clone"
      >
        <template #leading
          ><i
            class="az az-copy"
            aria-hidden="true"
        /></template>
      </DropdownMenuItem>
      <DropdownMenuItem
        v-if="eventsHref"
        value="events"
        :label="copy.viewInEvents"
        :href="eventsHref"
      >
        <template #leading
          ><i
            class="az az-real-time-events"
            aria-hidden="true"
        /></template>
      </DropdownMenuItem>
    </DropdownMenuGroup>
    <DropdownMenuGroup>
      <DropdownMenuItem
        value="delete"
        :label="copy.delete"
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
