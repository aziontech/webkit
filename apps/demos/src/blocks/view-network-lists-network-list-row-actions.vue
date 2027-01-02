<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/data-table'
  import type { DropdownMenuItemData } from '@aziontech/ui/dropdown-menu'
  import ResourceActions from '@aziontech/ui/resource-actions'
  import { computed } from 'vue'

  import { NETWORK_LISTS_COPY, type NetworkListsCopy } from './view-network-lists.network-lists-copy'

  export interface NetworkListRowActionsProps {
    /** The list the menu acts on, read in the menu's accessible name. */
    name: string
    /** Address of the Events page filtered to this network list; left out, View logs is hidden. */
    logsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<NetworkListsCopy>
  }

  const props = withDefaults(defineProps<NetworkListRowActionsProps>(), {
    logsHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  const copy = computed<NetworkListsCopy>(() => ({ ...NETWORK_LISTS_COPY, ...props.labels }))

  const items = computed<DropdownMenuItemData[]>(() => [
    { value: 'view', label: copy.value.viewDetails, icon: 'az az-eye' },
    { value: 'duplicate', label: copy.value.clone, icon: 'az az-copy' },
    { value: 'delete', label: copy.value.delete, icon: 'az az-trash', severity: 'danger' }
  ])
</script>

<template>
  <ResourceActions
    :name="name"
    :items="items"
    :logs-href="logsHref"
    @select="(event, value) => emit('select', event, value)"
  />
</template>
