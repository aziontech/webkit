<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/data-table'
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import { computed } from 'vue'

  import { NETWORK_LISTS_COPY, type NetworkListsCopy } from './view-network-lists.network-lists-copy'

  export interface NetworkListRowActionsProps {
    /** The list the menu acts on, read in the menu's accessible name. */
    name: string
    /** Address of the Events page filtered to this network list; left out, View in Events is hidden. */
    eventsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<NetworkListsCopy>
  }

  const props = withDefaults(defineProps<NetworkListRowActionsProps>(), {
    eventsHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  const copy = computed<NetworkListsCopy>(() => ({ ...NETWORK_LISTS_COPY, ...props.labels }))

  const everyday = computed(() => [
    { value: 'view', label: copy.value.viewDetails, icon: 'az az-eye' },
    { value: 'duplicate', label: copy.value.clone, icon: 'az az-copy' }
  ])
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
