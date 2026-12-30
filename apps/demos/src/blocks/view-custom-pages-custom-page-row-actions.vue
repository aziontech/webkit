<script setup lang="ts">
  import type { DropdownMenuItemValue } from '@aziontech/ui/data-table'
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import TableCellActions from '@aziontech/ui/table-cell-actions'
  import type { ResourceRowAction } from '@aziontech/ui/utils/resource-definition'
  import { computed } from 'vue'

  import { CUSTOM_PAGES_COPY, type CustomPagesCopy } from './view-custom-pages.custom-pages-copy'

  export interface ViewCustomPagesRowActionsProps {
    /** The record the menu acts on, read in the menu's accessible name. */
    name: string
    /** The menu items, from the resource definition; destructive ones go last, in their own group. */
    actions: ResourceRowAction[]
    /** Address of the Events page filtered to this custom page; left out, View in Events is hidden. */
    eventsHref?: string
    /** Copy that replaces the English defaults, key by key. */
    labels?: Partial<CustomPagesCopy>
  }

  const props = withDefaults(defineProps<ViewCustomPagesRowActionsProps>(), {
    eventsHref: undefined,
    labels: () => ({})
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

  const copy = computed<CustomPagesCopy>(() => ({ ...CUSTOM_PAGES_COPY, ...props.labels }))

  const everyday = computed(() => props.actions.filter((action) => !action.danger))
  const destructive = computed(() => props.actions.filter((action) => action.danger))
</script>

<template>
  <TableCellActions
    :name="name"
    @select="(event, value) => emit('select', event, value)"
  >
    <DropdownMenuGroup v-if="everyday.length || eventsHref">
      <DropdownMenuItem
        v-for="action in everyday"
        :key="action.value"
        :value="action.value"
        :label="action.label"
      >
        <template
          v-if="ICONS[action.value]"
          #leading
          ><i
            :class="ICONS[action.value]"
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
    <DropdownMenuGroup
      key="dropdown-menu-group-2"
      v-if="destructive.length"
    >
      <DropdownMenuItem
        v-for="action in destructive"
        :key="action.value"
        :value="action.value"
        :label="action.label"
        severity="danger"
      >
        <template
          v-if="ICONS[action.value]"
          #leading
          ><i
            :class="ICONS[action.value]"
            aria-hidden="true"
        /></template>
      </DropdownMenuItem>
    </DropdownMenuGroup>
  </TableCellActions>
</template>
