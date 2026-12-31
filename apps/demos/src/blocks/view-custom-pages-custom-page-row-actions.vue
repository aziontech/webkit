<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/data-table'
  import type { DropdownMenuItemData } from '@aziontech/ui/dropdown-menu'
  import ResourceActions from '@aziontech/ui/resource-actions'
  import type { ResourceRowAction } from '@aziontech/ui/utils/resource-definition'
  import { computed } from 'vue'

  export interface ViewCustomPagesRowActionsProps {
    /** The record the menu acts on, read in the menu's accessible name. */
    name: string
    /** The menu items, from the resource definition; destructive ones go last, in their own group. */
    actions: ResourceRowAction[]
    /** Address of the Events page filtered to this custom page; left out, View in Events is hidden. */
    eventsHref?: string
  }

  const props = withDefaults(defineProps<ViewCustomPagesRowActionsProps>(), {
    eventsHref: undefined
  })

  const emit = defineEmits<{
    select: [event: MouseEvent | KeyboardEvent, value: DropdownMenuItemValue]
  }>()

  const ICONS: Record<string, string> = {
    edit: 'az az-pencil',
    view: 'az az-eye',
    duplicate: 'az az-copy',
    delete: 'az az-trash'
  }

  const items = computed<DropdownMenuItemData[]>(() =>
    props.actions.map(({ value, label, danger }) => ({
      value,
      label,
      icon: ICONS[value],
      severity: danger ? 'danger' : 'neutral'
    }))
  )
</script>

<template>
  <ResourceActions
    :name="name"
    :items="items"
    :events-href="eventsHref"
    @select="(event, value) => emit('select', event, value)"
  />
</template>
