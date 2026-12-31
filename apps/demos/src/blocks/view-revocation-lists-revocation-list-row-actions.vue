<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/data-table'
  import type { DropdownMenuItemData } from '@aziontech/ui/dropdown-menu'
  import ResourceActions from '@aziontech/ui/resource-actions'
  import { computed } from 'vue'

  import { REVOCATION_LISTS_COPY, type RevocationListsCopy } from './view-revocation-lists.revocation-lists-copy'

  export interface RevocationListRowActionsProps {
    /** The list the menu acts on, read in the menu's accessible name. */
    name: string
    /** Address of the Events page filtered to this revocation list; left out, View in Events is hidden. */
    eventsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<RevocationListsCopy>
  }

  const props = withDefaults(defineProps<RevocationListRowActionsProps>(), {
    eventsHref: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  const copy = computed<RevocationListsCopy>(() => ({ ...REVOCATION_LISTS_COPY, ...props.labels }))

  const items = computed<DropdownMenuItemData[]>(() => [
    { value: 'view', label: copy.value.viewDetails, icon: 'az az-eye' },
    { value: 'replace', label: copy.value.replace, icon: 'az az-refresh' },
    { value: 'download', label: copy.value.download, icon: 'az az-download' },
    { value: 'delete', label: copy.value.delete, icon: 'az az-trash', severity: 'danger' }
  ])
</script>

<template>
  <ResourceActions
    :name="name"
    :items="items"
    :events-href="eventsHref"
    @select="(event, value) => emit('select', event, value)"
  />
</template>
